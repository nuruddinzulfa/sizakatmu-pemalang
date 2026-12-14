<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Bukti Setor Zakat — {{ $record['serial'] }}</title>
    <style>
        body {
            font-family: DejaVu Sans, Arial, sans-serif;
            color: #18181B;
            margin: 0;
            padding: 20px;
            font-size: 12px;
        }
        .card {
            border: 1.5px solid #E4E4E7;
            border-radius: 10px;
            padding: 20px 24px;
        }
        .header {
            border-bottom: 2px solid #EA580C;
            padding-bottom: 12px;
            margin-bottom: 16px;
        }
        .brand {
            font-size: 18px;
            font-weight: bold;
            color: #EA580C;
            letter-spacing: 0.5px;
        }
        .sub {
            font-size: 11px;
            color: #52525B;
            margin-top: 2px;
        }
        .title {
            font-size: 15px;
            font-weight: bold;
            margin-bottom: 12px;
            text-transform: uppercase;
            letter-spacing: 0.6px;
        }
        table.meta {
            width: 100%;
            border-collapse: collapse;
        }
        table.meta td {
            padding: 6px 4px;
            vertical-align: top;
            border-bottom: 1px solid #F4F4F5;
        }
        .label {
            width: 34%;
            color: #52525B;
            font-weight: bold;
        }
        .amount {
            font-size: 16px;
            font-weight: bold;
            color: #EA580C;
        }
        .footer-grid {
            width: 100%;
            margin-top: 18px;
        }
        .badge {
            display: inline-block;
            padding: 3px 10px;
            border-radius: 999px;
            background: #FFEDD5;
            color: #C2410C;
            font-weight: bold;
            font-size: 11px;
        }
        .qr-box {
            text-align: right;
        }
        .qr-caption {
            font-size: 9px;
            color: #71717A;
            margin-top: 4px;
        }
    </style>
</head>
<body>
    <div class="card">
        <div class="header">
            <div class="brand">SiZakatMu · LAZISMU KABUPATEN PEMALANG</div>
            <div class="sub">Lembaga Amil Zakat Infaq dan Shadaqah Muhammadiyah Kabupaten Pemalang</div>
        </div>

        <div class="title">Bukti Setor Zakat (BSZ) Resmi — {{ $record['serial'] }}</div>

        <table class="meta">
            <tr>
                <td class="label">Nama Muzakki</td>
                <td>{{ $record['muzakkiName'] }}</td>
            </tr>
            <tr>
                <td class="label">Domisili Kecamatan</td>
                <td>Kecamatan {{ $record['district'] }}, Kabupaten Pemalang</td>
            </tr>
            <tr>
                <td class="label">Jenis Zakat</td>
                <td>{{ $record['zakatType'] }}</td>
            </tr>
            <tr>
                <td class="label">Nominal Zakat</td>
                <td class="amount">Rp {{ number_format($record['amount'], 0, ',', '.') }}</td>
            </tr>
            <tr>
                <td class="label">Metode & Waktu</td>
                <td>{{ $record['paymentMethod'] }} · {{ $record['date'] }}</td>
            </tr>
            <tr>
                <td class="label">Status Jejak Dana</td>
                <td><span class="badge">{{ $record['status'] }}</span> — {{ $record['allocatedTo'] }}</td>
            </tr>
        </table>

        <table class="footer-grid">
            <tr>
                <td style="width: 68%; vertical-align: bottom; color: #52525B; font-size: 10px; line-height: 1.5;">
                    Dokumen ini diterbitkan secara otomatis oleh sistem SiZakatMu Pemalang.<br>
                    Keaslian BSZ dapat diverifikasi melalui nomor seri <strong>{{ $record['serial'] }}</strong>.<br>
                    <em>Semoga Allah memberikan pahala atas apa yang ditunaikan dan memberkahi harta yang tersisa.</em>
                </td>
                <td class="qr-box" style="width: 32%;">
                    <img src="{{ $qrDataUri }}" alt="QR Verifikasi BSZ" width="88" height="88"><br>
                    <div class="qr-caption">Verifikasi QR · {{ $record['serial'] }}</div>
                </td>
            </tr>
        </table>
    </div>
</body>
</html>
