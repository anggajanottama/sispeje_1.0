<?= $this->extend('layouts/main') ?>
<?= $this->section('content') ?>

<?php function rupiah($n) { return 'Rp ' . number_format((float)$n, 0, ',', '.'); } ?>

<!-- Filter & Actions -->
<div class="card mb-3">
    <div class="card-body py-3">
        <form method="get" class="row g-2 align-items-end">
            <div class="col-sm-3">
                <label class="form-label fw-semibold" style="font-size:.8rem">Tahun Anggaran</label>
                <select name="fy" class="form-select form-select-sm" onchange="this.form.submit()">
                    <?php foreach ($years as $y): ?>
                    <option value="<?= $y['id'] ?>" <?= $fyId == $y['id'] ? 'selected' : '' ?>><?= esc($y['label']) ?></option>
                    <?php endforeach; ?>
                </select>
            </div>
            <div class="col-sm-3">
                <label class="form-label fw-semibold" style="font-size:.8rem">Sub Kegiatan</label>
                <select name="sk" class="form-select form-select-sm" onchange="this.form.submit()">
                    <option value="">Semua</option>
                    <?php foreach ($subKegiatanList as $sk): ?>
                    <option value="<?= $sk['id'] ?>" <?= $skId == $sk['id'] ? 'selected' : '' ?>><?= esc($sk['code'] . ' — ' . mb_substr($sk['name'], 0, 40)) ?></option>
                    <?php endforeach; ?>
                </select>
            </div>
            <div class="col-sm-3">
                <label class="form-label fw-semibold" style="font-size:.8rem">Jenis Belanja</label>
                <select name="pi" class="form-select form-select-sm" onchange="this.form.submit()">
                    <option value="">Semua</option>
                    <?php foreach ($predefinedItems as $pi): ?>
                    <option value="<?= $pi['id'] ?>" <?= $piId == $pi['id'] ? 'selected' : '' ?>><?= esc($pi['name']) ?></option>
                    <?php endforeach; ?>
                </select>
            </div>
            <div class="col-sm-3 d-flex gap-2">
                <a href="<?= site_url('transaksi/baru') ?>" class="btn btn-primary btn-sm flex-grow-1">
                    <i class="bi bi-plus-lg"></i> Tambah
                </a>
                <a href="<?= site_url('laporan/export-transaksi') ?>?fy=<?= $fyId ?>" class="btn btn-outline-success btn-sm">
                    <i class="bi bi-file-earmark-excel"></i>
                </a>
            </div>
        </form>
    </div>
</div>

<!-- Table -->
<div class="card">
    <div class="card-header d-flex justify-content-between align-items-center">
        <span class="fw-semibold">Daftar Transaksi</span>
        <span class="badge bg-secondary"><?= $total ?> data</span>
    </div>
    <div class="table-responsive">
        <table class="table table-hover mb-0">
            <thead class="table-light">
                <tr>
                    <th>Tanggal</th>
                    <th>Sub Kegiatan</th>
                    <th>Jenis Belanja</th>
                    <th>Keterangan</th>
                    <th class="text-end">Jumlah</th>
                    <th class="text-center">Arsip</th>
                    <th class="text-center">Aksi</th>
                </tr>
            </thead>
            <tbody>
                <?php if (empty($transactions)): ?>
                <tr><td colspan="7" class="text-center text-muted py-4">Belum ada transaksi</td></tr>
                <?php else: ?>
                <?php foreach ($transactions as $tx): ?>
                <tr>
                    <td class="text-nowrap text-muted" style="font-size:.8rem"><?= date('d/m/Y', strtotime($tx['transaction_date'])) ?></td>
                    <td>
                        <span class="badge bg-light text-dark border me-1"><?= esc($tx['sub_kegiatan_code']) ?></span>
                        <span style="font-size:.85rem" class="text-truncate d-inline-block" style="max-width:120px"><?= esc(mb_substr($tx['sub_kegiatan_name'], 0, 30)) ?></span>
                    </td>
                    <td style="font-size:.85rem"><?= esc($tx['item_name']) ?></td>
                    <td class="text-muted" style="font-size:.82rem; max-width:140px">
                        <span class="text-truncate d-block"><?= esc($tx['description'] ?: '-') ?></span>
                    </td>
                    <td class="text-end fw-semibold rupiah text-nowrap"><?= rupiah($tx['amount']) ?></td>
                    <td class="text-center">
                        <?php if ($tx['archive_filename']): ?>
                        <a href="<?= site_url('transaksi/' . $tx['id'] . '/arsip') ?>" target="_blank" class="btn btn-sm btn-outline-info py-0 px-2" style="font-size:.75rem">
                            <i class="bi bi-paperclip"></i> Lihat
                        </a>
                        <?php else: ?>
                        <span class="text-muted" style="font-size:.8rem">-</span>
                        <?php endif; ?>
                    </td>
                    <td class="text-center">
                        <div class="btn-group btn-group-sm">
                            <a href="<?= site_url('transaksi/' . $tx['id'] . '/edit') ?>" class="btn btn-outline-secondary" title="Edit">
                                <i class="bi bi-pencil"></i>
                            </a>
                            <form method="post" action="<?= site_url('transaksi/' . $tx['id'] . '/hapus') ?>" class="d-inline" onsubmit="return confirm('Hapus transaksi ini?')">
                                <?= csrf_field() ?>
                                <button class="btn btn-outline-danger" title="Hapus"><i class="bi bi-trash"></i></button>
                            </form>
                        </div>
                    </td>
                </tr>
                <?php endforeach; ?>
                <?php endif; ?>
            </tbody>
        </table>
    </div>

    <!-- Pagination -->
    <?php if ($totalPages > 1): ?>
    <div class="card-footer d-flex justify-content-between align-items-center py-2">
        <small class="text-muted">Halaman <?= $page ?> dari <?= $totalPages ?></small>
        <nav>
            <ul class="pagination pagination-sm mb-0">
                <?php for ($p = 1; $p <= $totalPages; $p++): ?>
                <li class="page-item <?= $p == $page ? 'active' : '' ?>">
                    <a class="page-link" href="?fy=<?= $fyId ?>&sk=<?= $skId ?>&pi=<?= $piId ?>&page=<?= $p ?>"><?= $p ?></a>
                </li>
                <?php endfor; ?>
            </ul>
        </nav>
    </div>
    <?php endif; ?>
</div>

<?= $this->endSection() ?>
