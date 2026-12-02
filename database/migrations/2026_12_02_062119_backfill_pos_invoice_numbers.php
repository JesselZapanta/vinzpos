<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

return new class extends Migration
{
    public function up(): void
    {
        $oldSales = DB::table('sales')
            ->where('invoice_number', 'like', 'INV-____-____')
            ->orderBy('id')
            ->get(['id', 'invoice_number', 'sold_at', 'created_at', 'notes']);

        if ($oldSales->isEmpty()) {
            return;
        }

        DB::transaction(function () use ($oldSales): void {
            $maxSequences = [];

            foreach ($oldSales as $sale) {
                $period = Carbon::parse($sale->sold_at ?? $sale->created_at)
                    ->format('Ymd');
                $prefix = 'INV-'.$period.'-';

                if (! array_key_exists($period, $maxSequences)) {
                    $maxSequences[$period] = DB::table('sales')
                        ->where('invoice_number', 'like', $prefix.'____')
                        ->pluck('invoice_number')
                        ->map(function ($number): int {
                            return (int) substr((string) $number, -4);
                        })
                        ->max() ?? 0;
                }

                $maxSequences[$period] += 1;
                $newNumber = $prefix.str_pad(
                    (string) $maxSequences[$period],
                    4,
                    '0',
                    STR_PAD_LEFT,
                );

                $annotation = 'Renumbered from '.$sale->invoice_number;
                $notes = $sale->notes
                    ? $sale->notes.'; '.$annotation
                    : $annotation;

                DB::table('sales')->where('id', $sale->id)->update([
                    'invoice_number' => $newNumber,
                    'notes' => Str::limit($notes, 255, ''),
                ]);

                $sequence = DB::table('document_sequences')
                    ->where('document_type', 'INV')
                    ->where('period', $period)
                    ->first();

                if ($sequence) {
                    DB::table('document_sequences')
                        ->where('id', $sequence->id)
                        ->update([
                            'last_number' => max(
                                (int) $sequence->last_number,
                                $maxSequences[$period],
                            ),
                            'updated_at' => now(),
                        ]);

                    continue;
                }

                DB::table('document_sequences')->insert([
                    'document_type' => 'INV',
                    'period' => $period,
                    'last_number' => $maxSequences[$period],
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        });
    }

    public function down(): void
    {
        $renumbered = DB::table('sales')
            ->where('notes', 'like', '%Renumbered from %')
            ->get(['id', 'invoice_number', 'notes', 'sold_at', 'created_at']);

        if ($renumbered->isEmpty()) {
            return;
        }

        $periods = [];

        DB::transaction(function () use ($renumbered, &$periods): void {
            foreach ($renumbered as $sale) {
                if (! preg_match(
                    '/Renumbered from (INV-\d{4}-\d{4})/',
                    (string) $sale->notes,
                    $matches,
                )) {
                    continue;
                }

                $annotation = $matches[0];
                $notes = Str::replace(
                    '; '.$annotation,
                    '',
                    (string) $sale->notes,
                );
                $notes = trim(
                    Str::replace($annotation, '', $notes),
                    " \t\n\r\0\x0B;",
                );

                $periods[Carbon::parse($sale->sold_at ?? $sale->created_at)
                    ->format('Ymd')] = true;

                DB::table('sales')->where('id', $sale->id)->update([
                    'invoice_number' => $matches[1],
                    'notes' => $notes !== '' ? $notes : null,
                ]);
            }

            foreach (array_keys($periods) as $period) {
                $max = DB::table('sales')
                    ->where('invoice_number', 'like', 'INV-'.$period.'-____')
                    ->pluck('invoice_number')
                    ->map(function ($number): int {
                        return (int) substr((string) $number, -4);
                    })
                    ->max() ?? 0;

                $sequence = DB::table('document_sequences')
                    ->where('document_type', 'INV')
                    ->where('period', $period)
                    ->first();

                if ($max === 0) {
                    if ($sequence) {
                        DB::table('document_sequences')
                            ->where('id', $sequence->id)
                            ->delete();
                    }

                    continue;
                }

                if ($sequence) {
                    DB::table('document_sequences')
                        ->where('id', $sequence->id)
                        ->update([
                            'last_number' => min(
                                (int) $sequence->last_number,
                                $max,
                            ),
                            'updated_at' => now(),
                        ]);

                    continue;
                }

                DB::table('document_sequences')->insert([
                    'document_type' => 'INV',
                    'period' => $period,
                    'last_number' => $max,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        });
    }
};
