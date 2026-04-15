<?= $this->extend('layouts/main') ?>
<?= $this->section('content') ?>

<?php function rupiah($n) { return 'Rp ' . number_format((float)$n, 0, ',', '.'); } ?>

<!-- Filter -->
<div class="card mb-3">
    <div class="card-body py-3">
        <form method="get" class="row g-2 align-items-end">
            <div class="col-sm-4">
                <label class="form-label fw-semibold" style="font-size:.8rem">Tahun Anggaran</label>
                <select name="fy" class="form-select form-select-sm" onchange="this.form.submit()">
                    <?php foreach ($years as $y): ?>
                    <option value="<?= $y['id'] ?>" <?= $fyId == $y['id'] ? 'selected' : '' ?>><?= esc($y['label']) ?></option>
                    <?php endforeach; ?>
                </select>
            </div>
            <div class="col-sm-8 d-flex gap-2">
                <a href="<?= site_url('laporan/export-laporan') ?>?fy=<?= $fyId ?>" class="btn btn-success btn-sm">
                    <i class="bi bi-file-earmark-excel"></i> Export Laporan Realisasi
                </a>
                <a href="<?= site_url('laporan/export-transaksi') ?>?fy=<?= $fyId ?>" class="btn btn-outline-success btn-sm">
                    <i class="bi bi-file-earmark-excel"></i> Export Daftar Transaksi
                </a>
            </div>
        </form>
    </div>
</div>

<!-- Report Table -->
<div class="card">
    <div class="card-header d-flex justify-content-between align-items-center">
        <span class="fw-semibold">Rekapitulasi Realisasi Anggaran</span>
        <span class="fw-bold text-primary rupiah"><?= rupiah($grandTotal) ?></span>
    </div>
    <div class="table-responsive">
        <table class="table table-hover mb-0">
            <thead class="table-light">
                <tr>
                    <th>No</th>
                    <th>Sub Kegiatan</th>
                    <th>Kode Rekening</th>
                    <th>Jenis Belanja</th>
                    <th class="text-center">Jml Transaksi</th>
                    <th class="text-end">Total Realisasi (Rp)</th>
                </tr>
            </thead>
            <tbody>
                <?php if (empty($reportData)): ?>
                <tr><td colspan="6" class="text-center text-muted py-4">Belum ada data realisasi</td></tr>
                <?php else: ?>
                <?php $no = 1; foreach ($reportData as $r): ?>
                <tr>
                    <td class="text-muted"><?= $no++ ?></td>
                    <td style="font-size:.85rem">
                        <?php if ($r['code']): ?><span class="badge bg-light text-dark border me-1"><?= esc($r['code']) ?></span><?php endif; ?>
                        <?= esc(mb_substr($r['sk_name'] ?? '-', 0, 50)) ?>
                    </td>
                    <td><span class="badge bg-light text-dark border"><?= esc($r['kode_rekening'] ?? '-') ?></span></td>
                    <td style="font-size:.85rem"><?= esc($r['item_name']) ?></td>
                    <td class="text-center"><?= $r['count'] ?></td>
                    <td class="text-end fw-semibold rupiah"><?= rupiah($r['total_amount']) ?></td>
                </tr>
                <?php endforeach; ?>
                <tr class="table-light fw-bold">
                    <td colspan="5" class="text-end">GRAND TOTAL</td>
                    <td class="text-end text-primary rupiah"><?= rupiah($grandTotal) ?></td>
                </tr>
                <?php endif; ?>
            </tbody>
        </table>
    </div>
</div>

<?= $this->endSection() ?>
