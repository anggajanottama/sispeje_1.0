<?= $this->extend('layouts/main') ?>
<?= $this->section('content') ?>

<?php function rupiah($n) { return 'Rp ' . number_format((float)$n, 0, ',', '.'); } ?>

<div class="mb-3">
    <a href="<?= site_url('sub-kegiatan') ?>" class="btn btn-outline-secondary btn-sm"><i class="bi bi-arrow-left"></i> Kembali</a>
</div>

<div class="card mb-3">
    <div class="card-body">
        <div class="row">
            <div class="col-md-6">
                <div class="text-muted" style="font-size:.78rem">Kode</div>
                <div class="fw-semibold"><?= esc($sk['code']) ?></div>
            </div>
            <div class="col-md-6">
                <div class="text-muted" style="font-size:.78rem">Nama Sub Kegiatan</div>
                <div class="fw-semibold"><?= esc($sk['name']) ?></div>
            </div>
            <div class="col-md-6 mt-2">
                <div class="text-muted" style="font-size:.78rem">Total Pagu</div>
                <div class="fw-semibold text-primary rupiah"><?= rupiah($sk['pagu']) ?></div>
            </div>
            <?php if ($sk['description']): ?>
            <div class="col-12 mt-2">
                <div class="text-muted" style="font-size:.78rem">Keterangan</div>
                <div><?= esc($sk['description']) ?></div>
            </div>
            <?php endif; ?>
        </div>
    </div>
</div>

<div class="card">
    <div class="card-header fw-semibold">Rincian Anggaran per Jenis Belanja</div>
    <div class="table-responsive">
        <table class="table table-hover mb-0">
            <thead class="table-light">
                <tr>
                    <th>Kode Rekening</th>
                    <th>Jenis Belanja</th>
                    <th class="text-end">Pagu (Rp)</th>
                    <th class="text-end">Realisasi (Rp)</th>
                    <th>Serapan</th>
                </tr>
            </thead>
            <tbody>
                <?php if (empty($budgets)): ?>
                <tr><td colspan="5" class="text-center text-muted py-4">Belum ada rincian anggaran. Tambahkan melalui halaman Sub Kegiatan.</td></tr>
                <?php else: ?>
                <?php foreach ($budgets as $b):
                    $p = (float)$b['pagu']; $r = (float)$b['realisasi'];
                    $pct = $p > 0 ? min(100, round($r / $p * 100)) : 0;
                ?>
                <tr>
                    <td><span class="badge bg-light text-dark border"><?= esc($b['kode_rekening'] ?? '-') ?></span></td>
                    <td><?= esc($b['item_name']) ?></td>
                    <td class="text-end rupiah"><?= rupiah($p) ?></td>
                    <td class="text-end rupiah"><?= rupiah($r) ?></td>
                    <td style="min-width:120px">
                        <div class="d-flex align-items-center gap-2">
                            <div class="progress flex-grow-1" style="height:7px">
                                <div class="progress-bar <?= $pct >= 90 ? 'bg-danger' : ($pct >= 70 ? 'bg-warning' : 'bg-success') ?>" style="width:<?= $pct ?>%"></div>
                            </div>
                            <small><?= $pct ?>%</small>
                        </div>
                    </td>
                </tr>
                <?php endforeach; ?>
                <?php endif; ?>
            </tbody>
        </table>
    </div>
</div>

<?= $this->endSection() ?>
