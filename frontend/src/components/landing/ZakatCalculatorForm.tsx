import React from 'react';
import type { ZakatCalculationResult, ZakatInputState, ZakatType } from '../../lib/zakatCalculator';
import { FormattedNumberInput } from '../ui/CommonUi';

interface ZakatCalculatorFormProps {
  values: ZakatInputState;
  calculation: ZakatCalculationResult;
  onChangeType: (type: ZakatType) => void;
  onUpdateField: <K extends keyof ZakatInputState>(key: K, value: ZakatInputState[K]) => void;
}

const INPUT_CLASS =
  'w-full bg-transparent px-2.5 text-[16px] font-semibold text-[#18181B] tabular-nums focus:outline-none placeholder:text-[#A1A1AA]';

const RupiahField: React.FC<{
  id: string;
  label: string;
  value: number;
  onChange: (val: number) => void;
}> = ({ id, label, value, onChange }) => (
  <div>
    <label htmlFor={id} className="block text-[13px] font-semibold text-[#3F3F46] mb-1.5">
      {label}
    </label>
    <div className="h-[46px] px-3.5 rounded-[10px] bg-white border border-[#D4D4D8] flex items-center focus-within:ring-2 focus-within:ring-[#EA580C]">
      <span className="text-[14px] font-semibold text-[#71717A]">Rp</span>
      <FormattedNumberInput id={id} value={value} onChange={onChange} className={INPUT_CLASS} />
    </div>
  </div>
);

export const ZakatCalculatorForm: React.FC<ZakatCalculatorFormProps> = ({
  values,
  calculation,
  onChangeType,
  onUpdateField,
}) => (
  <div className="lg:col-span-6 rounded-[14px] bg-[#F8F9FA] border border-[#E4E4E7] p-6 sm:p-7">
    <div
      role="tablist"
      aria-label="Pilih Jenis Zakat"
      className="flex flex-wrap gap-2 pb-5 border-b border-[#E4E4E7]"
    >
      {[
        { id: 'profesi' as const, label: 'Profesi' },
        { id: 'maal' as const, label: 'Maal' },
        { id: 'perdagangan' as const, label: 'Perdagangan' },
        { id: 'pertanian' as const, label: 'Pertanian Pemalang' },
        { id: 'fitrah' as const, label: 'Fitrah (Beras)' },
      ].map((tab) => {
        const selected = values.zakatType === tab.id;
        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={selected}
            type="button"
            onClick={() => onChangeType(tab.id)}
            className={`h-[38px] px-4 rounded-full text-[14px] font-semibold transition-colors focus-ring ${
              selected
                ? 'bg-[#EA580C] text-white'
                : 'bg-white text-[#18181B] border border-[#D4D4D8] hover:border-[#EA580C]'
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>

    <div className="mt-6 space-y-4">
      {values.zakatType === 'profesi' && (
        <>
          <RupiahField
            id="inp-salary"
            label="Penghasilan Tetap per Bulan (Rp)"
            value={values.monthlySalary}
            onChange={(val) => onUpdateField('monthlySalary', val)}
          />
          <RupiahField
            id="inp-bonus"
            label="Tunjangan & Bonus Bulanan (Rp)"
            value={values.monthlyBonus}
            onChange={(val) => onUpdateField('monthlyBonus', val)}
          />
          <RupiahField
            id="inp-needs"
            label="Pengurang Kebutuhan Pokok (Rp)"
            value={values.monthlyNeeds}
            onChange={(val) => onUpdateField('monthlyNeeds', val)}
          />
        </>
      )}

      {values.zakatType === 'maal' && (
        <>
          <RupiahField
            id="inp-savings"
            label="Tabungan / Deposito / Giro (Rp)"
            value={values.savingsAsset}
            onChange={(val) => onUpdateField('savingsAsset', val)}
          />
          <RupiahField
            id="inp-gold"
            label="Nilai Emas / Perak / Surat Berharga (Rp)"
            value={values.goldAsset}
            onChange={(val) => onUpdateField('goldAsset', val)}
          />
          <RupiahField
            id="inp-debt-maal"
            label="Hutang Jatuh Tempo (Rp)"
            value={values.dueDebtMaal}
            onChange={(val) => onUpdateField('dueDebtMaal', val)}
          />
        </>
      )}

      {values.zakatType === 'perdagangan' && (
        <>
          <RupiahField
            id="inp-cap"
            label="Modal Usaha & Stok Barang (Rp)"
            value={values.businessCapital}
            onChange={(val) => onUpdateField('businessCapital', val)}
          />
          <RupiahField
            id="inp-profit"
            label="Keuntungan Bersih & Piutang Lancar (Rp)"
            value={values.businessProfit}
            onChange={(val) => onUpdateField('businessProfit', val)}
          />
          <RupiahField
            id="inp-bdebt"
            label="Hutang Dagang Jatuh Tempo (Rp)"
            value={values.businessDebt}
            onChange={(val) => onUpdateField('businessDebt', val)}
          />
        </>
      )}

      {values.zakatType === 'pertanian' && (
        <>
          <div>
            <label
              htmlFor="inp-harvest"
              className="block text-[13px] font-semibold text-[#3F3F46] mb-1.5"
            >
              Hasil Panen Gabah Kering (kg, Nisab 653 kg)
            </label>
            <div className="h-[46px] px-3.5 rounded-[10px] bg-white border border-[#D4D4D8] flex items-center justify-between focus-within:ring-2 focus-within:ring-[#EA580C]">
              <FormattedNumberInput
                id="inp-harvest"
                value={values.harvestKg}
                onChange={(val) => onUpdateField('harvestKg', val)}
                className="w-full bg-transparent px-1 text-[16px] font-semibold text-[#18181B] tabular-nums focus:outline-none placeholder:text-[#A1A1AA]"
              />
              <span className="text-[12px] font-bold uppercase text-[#71717A]">KG</span>
            </div>
          </div>
          <div>
            <span className="block text-[13px] font-semibold text-[#3F3F46] mb-1.5">
              Sistem Pengairan Sawah Pemalang
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onUpdateField('irrigationType', 'irigasi')}
                className={`p-3.5 rounded-[10px] text-left border transition-colors focus-ring ${
                  values.irrigationType === 'irigasi'
                    ? 'bg-[#EA580C] text-white border-[#EA580C]'
                    : 'bg-white text-[#18181B] border-[#D4D4D8]'
                }`}
              >
                <div className="text-[12px] font-bold uppercase opacity-80">Tarif 5%</div>
                <div className="text-[15px] font-bold mt-0.5">Irigasi Teknis</div>
              </button>
              <button
                type="button"
                onClick={() => onUpdateField('irrigationType', 'tadah_hujan')}
                className={`p-3.5 rounded-[10px] text-left border transition-colors focus-ring ${
                  values.irrigationType === 'tadah_hujan'
                    ? 'bg-[#EA580C] text-white border-[#EA580C]'
                    : 'bg-white text-[#18181B] border-[#D4D4D8]'
                }`}
              >
                <div className="text-[12px] font-bold uppercase opacity-80">Tarif 10%</div>
                <div className="text-[15px] font-bold mt-0.5">Tadah Hujan</div>
              </button>
            </div>
          </div>
          <RupiahField
            id="inp-gabah-price"
            label="Harga Konversi Gabah (Rp / kg)"
            value={values.gabahPricePerKg}
            onChange={(val) => onUpdateField('gabahPricePerKg', val)}
          />
        </>
      )}

      {values.zakatType === 'fitrah' && (
        <>
          <div>
            <span className="block text-[13px] font-semibold text-[#3F3F46] mb-1.5">
              Jumlah Anggota Keluarga (Jiwa)
            </span>
            <div className="h-[52px] px-3 rounded-[10px] bg-white border border-[#D4D4D8] flex items-center justify-between">
              <button
                type="button"
                aria-label="Kurangi jumlah jiwa"
                onClick={() => onUpdateField('familyMembers', Math.max(1, values.familyMembers - 1))}
                className="w-[38px] h-[38px] rounded-[8px] border border-[#E4E4E7] flex items-center justify-center text-[#18181B] hover:bg-[#EA580C] hover:text-white transition-colors focus-ring"
              >
                -
              </button>
              <span className="font-bebas text-[26px] text-[#18181B] tabular-nums">
                {values.familyMembers} Jiwa
              </span>
              <button
                type="button"
                aria-label="Tambah jumlah jiwa"
                onClick={() => onUpdateField('familyMembers', values.familyMembers + 1)}
                className="w-[38px] h-[38px] rounded-[8px] border border-[#E4E4E7] flex items-center justify-center text-[#18181B] hover:bg-[#EA580C] hover:text-white transition-colors focus-ring"
              >
                +
              </button>
            </div>
          </div>
          <div>
            <span className="block text-[13px] font-semibold text-[#3F3F46] mb-1.5">
              Standar Beras Lokal Pemalang
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onUpdateField('riceGrade', 'medium')}
                className={`p-3.5 rounded-[10px] text-left border transition-colors focus-ring ${
                  values.riceGrade === 'medium'
                    ? 'bg-[#EA580C] text-white border-[#EA580C]'
                    : 'bg-white text-[#18181B] border-[#D4D4D8]'
                }`}
              >
                <div className="text-[12px] font-bold uppercase opacity-80">Rp 14.500 / kg</div>
                <div className="text-[15px] font-bold mt-0.5">Beras Medium</div>
              </button>
              <button
                type="button"
                onClick={() => onUpdateField('riceGrade', 'premium')}
                className={`p-3.5 rounded-[10px] text-left border transition-colors focus-ring ${
                  values.riceGrade === 'premium'
                    ? 'bg-[#EA580C] text-white border-[#EA580C]'
                    : 'bg-white text-[#18181B] border-[#D4D4D8]'
                }`}
              >
                <div className="text-[12px] font-bold uppercase opacity-80">Rp 16.000 / kg</div>
                <div className="text-[15px] font-bold mt-0.5">Beras Premium</div>
              </button>
            </div>
          </div>
        </>
      )}

      <p className="pt-4 border-t border-[#E4E4E7] text-[14px] text-[#52525B]">
        {calculation.extraNote}
      </p>
    </div>
  </div>
);
