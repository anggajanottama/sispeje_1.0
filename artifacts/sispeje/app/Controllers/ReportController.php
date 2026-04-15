<?php

namespace App\Controllers;

use App\Models\FiscalYearModel;
use App\Models\SubKegiatanModel;
use App\Models\TransactionModel;
use CodeIgniter\Controller;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use PhpOffice\PhpSpreadsheet\Style\Alignment;
use PhpOffice\PhpSpreadsheet\Style\Border;
use PhpOffice\PhpSpreadsheet\Style\Fill;

class ReportController extends Controller
{
    public function index()
    {
        $fyModel = new FiscalYearModel();
        $skModel = new SubKegiatanModel();
        $txModel = new TransactionModel();

        $activeFY  = $fyModel->getActive();
        $fyId      = (int)($this->request->getGet('fy') ?: ($activeFY['id'] ?? 0));

        $reportData = [];
        $grandTotal = 0;

        if ($fyId) {
            $rows = $txModel->getReportGrouped($fyId);
            foreach ($rows as $row) {
                $reportData[] = $row;
                $grandTotal  += (float)$row['total_amount'];
            }
        }

        return view('reports/index', [
            'title'      => 'Laporan',
            'years'      => $fyModel->orderBy('year', 'DESC')->findAll(),
            'activeFY'   => $activeFY,
            'fyId'       => $fyId,
            'reportData' => $reportData,
            'grandTotal' => $grandTotal,
        ]);
    }

    public function exportLaporan()
    {
        $fyModel  = new FiscalYearModel();
        $txModel  = new TransactionModel();
        $_sessF = session()->get('selected_fy_id'); $fyId = (int)($this->request->getGet('fy') ?: ($_sessF ?: ($fyModel->getActive()['id'] ?? 0)));
        $fy       = $fyId ? $fyModel->find($fyId) : null;

        $rows = $fyId ? $txModel->getReportGrouped($fyId) : [];

        $spreadsheet = new Spreadsheet();
        $sheet = $spreadsheet->getActiveSheet();
        $sheet->setTitle('Laporan Realisasi');

        // Header
        $sheet->mergeCells('A1:G1');
        $sheet->setCellValue('A1', 'LAPORAN REALISASI ANGGARAN - SISPEJE');
        $sheet->mergeCells('A2:G2');
        $sheet->setCellValue('A2', 'BKPSDM Pamekasan - Bidang Pengembangan Aparatur');
        $sheet->mergeCells('A3:G3');
        $sheet->setCellValue('A3', $fy ? 'Tahun Anggaran: ' . $fy['label'] : 'Semua Tahun');

        $headers = ['No', 'Sub Kegiatan', 'Kode Rekening', 'Jenis Belanja', 'Jumlah Transaksi', 'Total Realisasi (Rp)', ''];
        $col = 'A';
        foreach ($headers as $h) {
            $sheet->setCellValue($col . '5', $h);
            $col++;
        }

        $row = 6;
        $no  = 1;
        $grand = 0;
        foreach ($rows as $r) {
            $sheet->setCellValue('A' . $row, $no++);
            $sheet->setCellValue('B' . $row, $r['sk_name']);
            $sheet->setCellValue('C' . $row, $r['kode_rekening'] ?? '-');
            $sheet->setCellValue('D' . $row, $r['item_name']);
            $sheet->setCellValue('E' . $row, $r['count']);
            $sheet->setCellValue('F' . $row, (float)$r['total_amount']);
            $grand += (float)$r['total_amount'];
            $row++;
        }

        $sheet->setCellValue('E' . $row, 'TOTAL');
        $sheet->setCellValue('F' . $row, $grand);
        $sheet->getStyle('F6:F' . $row)->getNumberFormat()->setFormatCode('#,##0');

        $sheet->getColumnDimension('B')->setWidth(35);
        $sheet->getColumnDimension('D')->setWidth(30);
        $sheet->getColumnDimension('F')->setWidth(22);

        $this->streamXlsx($spreadsheet, 'Laporan_Realisasi_' . ($fy['year'] ?? 'Semua') . '.xlsx');
    }

    public function exportTransaksi()
    {
        $fyModel  = new FiscalYearModel();
        $txModel  = new TransactionModel();
        $_sessF = session()->get('selected_fy_id'); $fyId = (int)($this->request->getGet('fy') ?: ($_sessF ?: ($fyModel->getActive()['id'] ?? 0)));
        $fy       = $fyId ? $fyModel->find($fyId) : null;

        $filters  = $fyId ? ['fiscal_year_id' => $fyId] : [];
        $result   = $txModel->getListWithRelations($filters, 9999, 0);
        $rows     = $result['data'];

        $spreadsheet = new Spreadsheet();
        $sheet = $spreadsheet->getActiveSheet();
        $sheet->setTitle('Daftar Transaksi');

        $sheet->mergeCells('A1:H1');
        $sheet->setCellValue('A1', 'DAFTAR TRANSAKSI - SISPEJE');
        $sheet->mergeCells('A2:H2');
        $sheet->setCellValue('A2', 'BKPSDM Pamekasan - ' . ($fy ? $fy['label'] : 'Semua Tahun'));

        $headers = ['No', 'Tanggal', 'Sub Kegiatan', 'Kode Rekening', 'Jenis Belanja', 'Keterangan', 'Jumlah (Rp)', 'Arsip'];
        foreach ($headers as $i => $h) {
            $sheet->setCellValueByColumnAndRow($i + 1, 4, $h);
        }

        $rowNum = 5;
        $no = 1;
        $grand = 0;
        foreach ($rows as $r) {
            $sheet->setCellValueByColumnAndRow(1, $rowNum, $no++);
            $sheet->setCellValueByColumnAndRow(2, $rowNum, $r['transaction_date']);
            $sheet->setCellValueByColumnAndRow(3, $rowNum, $r['sub_kegiatan_name']);
            $sheet->setCellValueByColumnAndRow(4, $rowNum, $r['kode_rekening'] ?? '-');
            $sheet->setCellValueByColumnAndRow(5, $rowNum, $r['item_name']);
            $sheet->setCellValueByColumnAndRow(6, $rowNum, $r['description'] ?? '-');
            $sheet->setCellValueByColumnAndRow(7, $rowNum, (float)$r['amount']);
            $sheet->setCellValueByColumnAndRow(8, $rowNum, $r['archive_filename'] ?? '-');
            $grand += (float)$r['amount'];
            $rowNum++;
        }

        $sheet->setCellValueByColumnAndRow(6, $rowNum, 'TOTAL');
        $sheet->setCellValueByColumnAndRow(7, $rowNum, $grand);
        $sheet->getStyleByColumnAndRow(7, 5, 7, $rowNum)->getNumberFormat()->setFormatCode('#,##0');

        $sheet->getColumnDimension('C')->setWidth(35);
        $sheet->getColumnDimension('E')->setWidth(28);
        $sheet->getColumnDimension('G')->setWidth(20);

        $this->streamXlsx($spreadsheet, 'Transaksi_' . ($fy['year'] ?? 'Semua') . '.xlsx');
    }

    private function streamXlsx(Spreadsheet $spreadsheet, string $filename): void
    {
        header('Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        header('Content-Disposition: attachment; filename="' . $filename . '"');
        header('Cache-Control: max-age=0');
        $writer = new Xlsx($spreadsheet);
        $writer->save('php://output');
        exit;
    }
}
