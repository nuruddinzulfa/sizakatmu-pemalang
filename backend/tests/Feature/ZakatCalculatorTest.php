<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ZakatCalculatorTest extends TestCase
{
    use RefreshDatabase;

    public function test_zakat_profesi_above_and_below_nisab(): void
    {
        $above = $this->postJson('/api/v1/zakat/calculate', [
            'zakat_type' => 'profesi',
            'monthly_salary' => 12500000,
            'monthly_bonus' => 1500000,
            'monthly_needs' => 0,
        ]);

        $above->assertOk()
            ->assertJsonPath('data.is_wajib', true)
            ->assertJsonPath('data.zakat_amount', 350000);

        $below = $this->postJson('/api/v1/zakat/calculate', [
            'zakat_type' => 'profesi',
            'monthly_salary' => 5000000,
            'monthly_bonus' => 0,
            'monthly_needs' => 0,
        ]);

        $below->assertOk()
            ->assertJsonPath('data.is_wajib', false)
            ->assertJsonPath('data.zakat_amount', 0);
    }

    public function test_zakat_pertanian_pemalang_irigasi_and_tadah_hujan(): void
    {
        $irigasi = $this->postJson('/api/v1/zakat/calculate', [
            'zakat_type' => 'pertanian',
            'harvest_kg' => 1850,
            'irrigation_type' => 'irigasi',
            'gabah_price_per_kg' => 6800,
        ]);

        $irigasi->assertOk()
            ->assertJsonPath('data.is_wajib', true)
            ->assertJsonPath('data.rate_percent', 5)
            ->assertJsonPath('data.zakat_amount', 629000);

        $rainfed = $this->postJson('/api/v1/zakat/calculate', [
            'zakat_type' => 'pertanian',
            'harvest_kg' => 1000,
            'irrigation_type' => 'tadah_hujan',
            'gabah_price_per_kg' => 6800,
        ]);

        $rainfed->assertOk()
            ->assertJsonPath('data.is_wajib', true)
            ->assertJsonPath('data.rate_percent', 10)
            ->assertJsonPath('data.zakat_amount', 680000);
    }

    public function test_zakat_maal_perdagangan_and_fitrah(): void
    {
        $this->postJson('/api/v1/zakat/calculate', [
            'zakat_type' => 'maal',
            'savings_asset' => 145000000,
            'gold_asset' => 25000000,
            'due_debt' => 10000000,
        ])->assertOk()
            ->assertJsonPath('data.is_wajib', true)
            ->assertJsonPath('data.zakat_amount', 4000000);

        $this->postJson('/api/v1/zakat/calculate', [
            'zakat_type' => 'perdagangan',
            'business_capital' => 160000000,
            'business_profit' => 35000000,
            'business_debt' => 15000000,
        ])->assertOk()
            ->assertJsonPath('data.is_wajib', true)
            ->assertJsonPath('data.zakat_amount', 4500000);

        $this->postJson('/api/v1/zakat/calculate', [
            'zakat_type' => 'fitrah',
            'family_members' => 4,
            'rice_grade' => 'premium',
        ])->assertOk()
            ->assertJsonPath('data.is_wajib', true)
            ->assertJsonPath('data.zakat_amount', 210000);
    }
}
