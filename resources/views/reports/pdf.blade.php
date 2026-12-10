<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <title>{{ $title }}</title>
    <style>
        @page {
            margin: 24px 26px 40px;
        }

        * {
            box-sizing: border-box;
        }

        body {
            font-family: 'DejaVu Sans', sans-serif;
            color: #1f2937;
            font-size: 9px;
            margin: 0;
        }

        table {
            border-collapse: collapse;
        }

        .header-table {
            width: 100%;
            background: #0B1220;
            color: #ffffff;
        }

        .header-table td {
            padding: 14px 16px;
            vertical-align: top;
        }

        .brand {
            font-size: 19px;
            font-weight: bold;
            letter-spacing: 0.5px;
            color: #ffffff;
        }

        .tagline {
            margin-top: 2px;
            font-size: 7px;
            color: #cbd5e1;
            letter-spacing: 1.4px;
            text-transform: uppercase;
        }

        .report-title {
            font-size: 16px;
            font-weight: bold;
            text-align: right;
            color: #ffffff;
        }

        .report-meta {
            margin-top: 3px;
            font-size: 7.5px;
            color: #cbd5e1;
            text-align: right;
        }

        .accent-line {
            height: 3px;
            background: #FFD400;
            margin: 8px 0 10px;
        }

        .info-table {
            width: 100%;
            margin-bottom: 10px;
        }

        .info-table td {
            padding: 2px 0;
            vertical-align: top;
            font-size: 7.5px;
            color: #475569;
        }

        .info-table .right {
            text-align: right;
        }

        .section-title {
            font-size: 7px;
            font-weight: bold;
            letter-spacing: 1px;
            text-transform: uppercase;
            color: #64748b;
            margin: 0 0 5px;
        }

        table.kpis {
            width: 100%;
            border-spacing: 6px;
            margin: 0 -6px 10px;
        }

        table.kpis td {
            background: #F7F8F4;
            border: 1px solid #E2E8F0;
            padding: 7px 9px;
            vertical-align: top;
        }

        .kpi-label {
            font-size: 6.5px;
            letter-spacing: 0.8px;
            text-transform: uppercase;
            color: #64748b;
        }

        .kpi-value {
            font-size: 12px;
            font-weight: bold;
            color: #0B1220;
            margin-top: 2px;
        }

        table.data {
            width: 100%;
        }

        table.data thead th {
            background: #0B4EA2;
            color: #ffffff;
            font-size: 6.8px;
            font-weight: bold;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            padding: 6px 5px;
            text-align: left;
        }

        table.data tbody td {
            padding: 5px;
            border-bottom: 1px solid #E2E8F0;
            font-size: 7.4px;
            vertical-align: top;
            word-wrap: break-word;
        }

        table.data tbody tr:nth-child(even) td {
            background: #F7F8F4;
        }

        table.data tr {
            page-break-inside: avoid;
        }

        .right {
            text-align: right;
        }

        .totals td {
            font-weight: bold;
            background: #FFF4C2 !important;
            border-top: 2px solid #0B1220;
            border-bottom: 1px solid #0B1220;
        }

        .empty {
            border: 1px dashed #cbd5e1;
            background: #F7F8F4;
            padding: 22px;
            text-align: center;
            color: #64748b;
            font-size: 9px;
            margin-top: 8px;
        }

        .footer-note {
            margin-top: 14px;
            padding-top: 8px;
            border-top: 1px solid #E2E8F0;
            font-size: 7px;
            color: #94a3b8;
        }
    </style>
</head>
<body>
    @php
        $addressLine = collect([
            $store?->address_line1,
            $store?->address_line2,
            $store?->city,
            $store?->province,
            $store?->postal_code,
            $store?->country,
        ])->filter()->implode(' · ');

        $contactLine = collect([$store?->phone, $store?->email])->filter()->implode(' · ');
    @endphp

    <table class="header-table">
        <tr>
            <td>
                <div class="brand">{{ $store?->store_name ?? 'Vinz-ITech' }}</div>
                <div class="tagline">POS &amp; Inventory</div>
            </td>
            <td>
                <div class="report-title">{{ $title }}</div>
                <div class="report-meta">{{ $period }} &middot; Generated {{ $generatedAt }}</div>
            </td>
        </tr>
    </table>

    <div class="accent-line"></div>

    <table class="info-table">
        <tr>
            <td>
                @if ($addressLine !== '')
                    {{ $addressLine }}<br>
                @endif
                @if ($contactLine !== '')
                    {{ $contactLine }}<br>
                @endif
                @if ($store?->tin)
                    TIN: {{ $store->tin }}
                @endif
            </td>
            <td class="right">
                {{ $rowCount }} {{ $rowCount === 1 ? 'row' : 'rows' }} &middot; Amounts in PHP (₱)
            </td>
        </tr>
    </table>

    @if (count($kpis) > 0)
        <table class="kpis">
            <tr>
                @foreach ($kpis as $kpi)
                    <td style="width: {{ 100 / max(count($kpis), 1) }}%">
                        <div class="kpi-label">{{ $kpi['label'] }}</div>
                        <div class="kpi-value">{{ $kpi['value'] }}</div>
                    </td>
                @endforeach
            </tr>
        </table>
    @endif

    @if (count($rows) > 0)
        <table class="data">
            <thead>
                <tr>
                    @foreach ($columns as $column)
                        <th class="{{ $column['align'] === 'right' ? 'right' : '' }}">
                            {{ $column['label'] }}
                        </th>
                    @endforeach
                </tr>
            </thead>
            <tbody>
                @foreach ($rows as $row)
                    <tr>
                        @foreach ($columns as $column)
                            <td class="{{ $column['align'] === 'right' ? 'right' : '' }}">
                                {{ $row[$column['key']] ?? '' }}
                            </td>
                        @endforeach
                    </tr>
                @endforeach

                @if ($totalsRow)
                    <tr class="totals">
                        @foreach ($columns as $column)
                            <td class="{{ $column['align'] === 'right' ? 'right' : '' }}">
                                {{ $totalsRow[$column['key']] ?? '' }}
                            </td>
                        @endforeach
                    </tr>
                @endif
            </tbody>
        </table>
    @else
        <div class="empty">No data for this report in the selected period.</div>
    @endif

    <div class="footer-note">
        {{ $description }} &middot; Generated by {{ $store?->store_name ?? 'Vinz-ITech' }} POS &amp; Inventory.
        @if ($store?->receipt_footer)
            {{ $store->receipt_footer }}
        @endif
    </div>
</body>
</html>
