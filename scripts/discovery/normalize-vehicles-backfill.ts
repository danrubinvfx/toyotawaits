/**
 * scripts/discovery/normalize-vehicles-backfill.ts
 *
 * Backfill / cleanup script to deduplicate redundant model strings
 * (e.g., "Sienna Hybrid" / "Sienna Mini Van" -> "Sienna", "Camry Hybrid" -> "Camry",
 * "bZ" / "bZ Woodland" -> "bZ4X", "Prius Prime" -> "Prius Plug-in Hybrid")
 * and normalize trim + drive_train ('FWD' | 'AWD' | 'RWD') across Supabase `vehicles`.
 */

import * as fs from 'fs';
import * as path from 'path';
import { createServerClient } from '../../src/lib/supabase/server';
import {
  normalizeDrivetrain,
  normalizeModelName,
  normalizeTrimLabel,
} from '../../lib/discovery/normalize';

function loadEnv() {
  const envFiles = ['.env.production', '.env.local', '.env'];
  for (const f of envFiles) {
    const full = path.resolve(process.cwd(), f);
    if (fs.existsSync(full)) {
      const text = fs.readFileSync(full, 'utf-8');
      for (const line of text.split(/\r?\n/)) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const idx = trimmed.indexOf('=');
        if (idx !== -1) {
          const k = trimmed.slice(0, idx).trim();
          let v = trimmed.slice(idx + 1).trim();
          if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
            v = v.slice(1, -1);
          }
          if (!process.env[k]) process.env[k] = v;
        }
      }
    }
  }
}
loadEnv();

async function main() {
  const supabase = createServerClient();
  const vehicles: any[] = [];
  let from = 0;
  const pageSize = 1000;

  while (true) {
    const { data, error } = await supabase
      .from('vehicles')
      .select('id, make, model, trim, drive_train, powertrain')
      .range(from, from + pageSize - 1);
    if (error) throw error;
    if (!data || data.length === 0) break;
    vehicles.push(...data);
    if (data.length < pageSize) break;
    from += pageSize;
  }

  console.log(`Loaded ${vehicles.length} vehicles for normalization backfill.`);

  const modelMerges: Record<string, { to: string; count: number }> = {};
  const drivetrainCounts: Record<string, number> = {};
  let updatedCount = 0;
  let errorCount = 0;

  for (const v of vehicles) {
    const newModel = normalizeModelName(v.model);
    let newTrim = normalizeTrimLabel(v.trim, newModel);
    if (!newTrim && /\bwoodland\b/i.test(v.model || '')) {
      newTrim = 'Woodland';
    }
    const newDriveTrain = normalizeDrivetrain(v.drive_train, v.trim, v.model, v.powertrain);
    const newPowertrain =
      v.powertrain ||
      (/^(Sienna|Camry|Crown|Sequoia|Crown Signia|Prius|C-HR)$/i.test(newModel) ? 'Hybrid' : null);

    if (newDriveTrain) {
      drivetrainCounts[newDriveTrain] = (drivetrainCounts[newDriveTrain] || 0) + 1;
    }

    const updates: Record<string, unknown> = {};
    if (newModel !== v.model) {
      updates.model = newModel;
      const key = `${v.model} -> ${newModel}`;
      if (!modelMerges[key]) modelMerges[key] = { to: newModel, count: 0 };
      modelMerges[key].count++;
    }
    if (newTrim !== v.trim) {
      updates.trim = newTrim;
    }
    if (newDriveTrain !== v.drive_train) {
      updates.drive_train = newDriveTrain;
    }
    if (newPowertrain !== v.powertrain) {
      updates.powertrain = newPowertrain;
    }

    if (Object.keys(updates).length > 0) {
      updates.updated_at = new Date().toISOString();
      const { error } = await supabase.from('vehicles').update(updates).eq('id', v.id);
      if (error) {
        errorCount++;
        console.error(`Failed updating vehicle ${v.id}:`, error.message);
      } else {
        updatedCount++;
      }
    }
  }

  console.log(`\nBackfill complete: ${updatedCount} vehicles updated, ${errorCount} errors.`);
  console.log('\nModel merges applied:');
  for (const [k, info] of Object.entries(modelMerges).sort((a, b) => b[1].count - a[1].count)) {
    console.log(`  ${k.padEnd(40)} : ${info.count}`);
  }
  console.log('\nDrivetrain distribution across all vehicles post-backfill:');
  for (const [dt, c] of Object.entries(drivetrainCounts)) {
    console.log(`  ${dt.padEnd(10)} : ${c}`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
