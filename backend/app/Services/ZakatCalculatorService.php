<?php

namespace App\Services;

class ZakatCalculatorService
{
     public const NISAB_GOLD_GRAMS = 85;
    public const NISAB_AGRICULTURE_KG = 653;

    public function calculate(string $type, array $input): array
    {
        $usesGoldNisab = in_array(
            $type,
            ['profesi', 'maal', 'perdagangan'],
            true
        );

        $goldPrice = (int) ($input['gold_price_per_gram'] ?? 0);

        if ($usesGoldNisab && $goldPrice <= 0) {
            throw new \InvalidArgumentException(
                'Harga emas harus tersedia untuk menghitung nisab zakat.'
            );
        }

        $nisabAnnual = self::NISAB_GOLD_GRAMS * $goldPrice;
        $nisabMonthly = (int) round($nisabAnnual / 12);

        return match ($type) {
            'profesi' => $this->calcProfesi($input, $nisabMonthly),
            'maal' => $this->calcMaal($input, $nisabAnnual),
            'perdagangan' => $this->calcPerdagangan($input, $nisabAnnual),
            'pertanian' => $this->calcPertanian($input),
            'fitrah' => $this->calcFitrah($input),
            default => throw new \InvalidArgumentException(
                "Jenis zakat tidak dikenali: {$type}"
            ),
        };
    }

    private function calcProfesi(array $input, int $nisabMonthly): array
    {
        $salary = max(0, (int) ($input['monthly_salary'] ?? 0));
        $bonus = max(0, (int) ($input['monthly_bonus'] ?? 0));
        $needs = max(0, (int) ($input['monthly_needs'] ?? 0));
        $net = max(0, $salary + $bonus - $needs);
        $eligible = $net >= $nisabMonthly;
        $amount = $eligible ? (int) round($net * 0.025) : 0;

        return [
            'zakat_type' => 'profesi',
            'label' => 'Zakat Profesi',
            'basis_amount' => $net,
            'nisab_amount' => $nisabMonthly,
            'rate_percent' => 2.5,
            'is_wajib' => $eligible,
            'zakat_amount' => $amount,
            'note' => $eligible
                ? 'Penghasilan bersih bulanan mencapai nisab setara 85 gr emas/tahun (kadar 2,5%).'
                : 'Belum mencapai nisab bulanan; dapat ditunaikan sebagai infak/sedekah.',
        ];
    }

    private function calcMaal(array $input, int $nisabAnnual): array
    {
        $savings = max(0, (int) ($input['savings_asset'] ?? 0));
        $gold = max(0, (int) ($input['gold_asset'] ?? 0));
        $debt = max(0, (int) ($input['due_debt'] ?? 0));
        $net = max(0, $savings + $gold - $debt);
        $eligible = $net >= $nisabAnnual;
        $amount = $eligible ? (int) round($net * 0.025) : 0;

        return [
            'zakat_type' => 'maal',
            'label' => 'Zakat Maal',
            'basis_amount' => $net,
            'nisab_amount' => $nisabAnnual,
            'rate_percent' => 2.5,
            'is_wajib' => $eligible,
            'zakat_amount' => $amount,
            'note' => $eligible
                ? 'Harta bersih haul 1 tahun mencapai nisab 85 gr emas (kadar 2,5%).'
                : 'Harta bersih belum mencapai nisab 85 gr emas.',
        ];
    }

    private function calcPerdagangan(array $input, int $nisabAnnual): array
    {
        $capital = max(0, (int) ($input['business_capital'] ?? 0));
        $profit = max(0, (int) ($input['business_profit'] ?? 0));
        $debt = max(0, (int) ($input['business_debt'] ?? 0));
        $net = max(0, $capital + $profit - $debt);
        $eligible = $net >= $nisabAnnual;
        $amount = $eligible ? (int) round($net * 0.025) : 0;

        return [
            'zakat_type' => 'perdagangan',
            'label' => 'Zakat Perdagangan',
            'basis_amount' => $net,
            'nisab_amount' => $nisabAnnual,
            'rate_percent' => 2.5,
            'is_wajib' => $eligible,
            'zakat_amount' => $amount,
            'note' => $eligible
                ? 'Aset usaha lancar dikurangi utang jangka pendek mencapai nisab 85 gr emas (kadar 2,5%).'
                : 'Aset perdagangan bersih belum mencapai nisab 85 gr emas.',
        ];
    }

    private function calcPertanian(array $input): array
    {
        $harvestKg = max(0, (int) ($input['harvest_kg'] ?? 0));
        $irrigation = ($input['irrigation_type'] ?? 'irigasi') === 'tadah_hujan' ? 'tadah_hujan' : 'irigasi';
        $pricePerKg = max(0, (int) ($input['gabah_price_per_kg'] ?? 6800));

        $rate = $irrigation === 'tadah_hujan' ? 0.10 : 0.05;
        $eligible = $harvestKg >= self::NISAB_AGRICULTURE_KG;
        $grossValue = $harvestKg * $pricePerKg;
        $amount = $eligible ? (int) round($grossValue * $rate) : 0;

        return [
            'zakat_type' => 'pertanian',
            'label' => 'Zakat Pertanian Pemalang',
            'basis_amount' => $grossValue,
            'nisab_amount' => self::NISAB_AGRICULTURE_KG * $pricePerKg,
            'nisab_kg' => self::NISAB_AGRICULTURE_KG,
            'rate_percent' => $rate * 100,
            'is_wajib' => $eligible,
            'zakat_amount' => $amount,
            'note' => $eligible
                ? sprintf('Hasil panen %d kg gabah mencapai nisab 653 kg (kadar %d%%).', $harvestKg, (int) ($rate * 100))
                : 'Hasil panen belum mencapai nisab 653 kg gabah kering.',
        ];
    }

    private function calcFitrah(array $input): array
    {
        $members = max(1, (int) ($input['family_members'] ?? 1));
        $grade = ($input['rice_grade'] ?? 'medium') === 'premium' ? 'premium' : 'medium';
        $perPerson = $grade === 'premium' ? 52500 : 45500;
        $amount = $members * $perPerson;

        return [
            'zakat_type' => 'fitrah',
            'label' => 'Zakat Fitrah (Beras Pemalang)',
            'basis_amount' => $amount,
            'nisab_amount' => $perPerson,
            'rate_percent' => 100,
            'is_wajib' => true,
            'zakat_amount' => $amount,
            'note' => sprintf('Wajib fitrah untuk %d jiwa setara 3,5 liter / 2,5 kg beras %s lokal Pemalang.', $members, $grade),
        ];
    }
}
