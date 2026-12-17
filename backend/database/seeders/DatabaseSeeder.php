<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            DistrictSeeder::class,
            SpkCriteriaSeeder::class,
            DistributionStorySeeder::class,
            DemoDataSeeder::class,
        ]);
    }
}
