<?= $this->extend('layouts/main') ?>
<?= $this->section('content') ?>

<div class="row justify-content-center">
    <div class="col-lg-8">
        <div class="card">
            <div class="card-header">
                <h6 class="fw-semibold mb-0">Edit Transaksi #<?= $tx['id'] ?></h6>
            </div>
            <div class="card-body">
                <form method="post" action="<?= site_url('transaksi/' . $tx['id'] . '/edit') ?>" enctype="multipart/form-data">
                    <?= csrf_field() ?>
                    <div class="row g-3">
                        <div class="col-md-6">
                            <label class="form-label fw-semibold">Tahun Anggaran <span class="text-danger">*</span></label>
                            <select name="fiscal_year_id" class="form-select" required>
                                <?php foreach ($years as $y): ?>
                                <option value="<?= $y['id'] ?>" <?= $tx['fiscal_year_id'] == $y['id'] ? 'selected' : '' ?>><?= esc($y['label']) ?></option>
                                <?php endforeach; ?>
                            </select>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label fw-semibold">Tanggal <span class="text-danger">*</span></label>
                            <input type="date" name="transaction_date" class="form-control" value="<?= esc($tx['transaction_date']) ?>" required>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label fw-semibold">Sub Kegiatan <span class="text-danger">*</span></label>
                            <select name="sub_kegiatan_id" class="form-select" required>
                                <?php foreach ($subKegiatanList as $sk): ?>
                                <option value="<?= $sk['id'] ?>" <?= $tx['sub_kegiatan_id'] == $sk['id'] ? 'selected' : '' ?>><?= esc($sk['code'] . ' — ' . $sk['name']) ?></option>
                                <?php endforeach; ?>
                            </select>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label fw-semibold">Jenis Belanja <span class="text-danger">*</span></label>
                            <select name="predefined_item_id" class="form-select" required>
                                <?php foreach ($predefinedItems as $pi): ?>
                                <option value="<?= $pi['id'] ?>" <?= $tx['predefined_item_id'] == $pi['id'] ? 'selected' : '' ?>><?= esc(($pi['kode_rekening'] ? $pi['kode_rekening'] . ' — ' : '') . $pi['name']) ?></option>
                                <?php endforeach; ?>
                            </select>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label fw-semibold">Jumlah (Rp) <span class="text-danger">*</span></label>
                            <input type="number" name="amount" class="form-control" value="<?= $tx['amount'] ?>" min="0" step="any" required>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label fw-semibold">Arsip Baru <small class="text-muted">(maks. 1 MB, kosongkan jika tidak diubah)</small></label>
                            <?php if ($tx['archive_filename']): ?>
                            <div class="mb-1">
                                <small>Saat ini: <a href="<?= site_url('transaksi/' . $tx['id'] . '/arsip') ?>" target="_blank"><?= esc($tx['archive_filename']) ?></a></small>
                            </div>
                            <?php endif; ?>
                            <input type="file" name="archive" class="form-control" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx">
                        </div>
                        <div class="col-12">
                            <label class="form-label fw-semibold">Keterangan</label>
                            <textarea name="description" class="form-control" rows="2"><?= esc($tx['description'] ?? '') ?></textarea>
                        </div>
                        <div class="col-12 d-flex gap-2">
                            <button type="submit" class="btn btn-primary px-4">
                                <i class="bi bi-save me-1"></i> Perbarui
                            </button>
                            <a href="<?= site_url('transaksi') ?>" class="btn btn-outline-secondary px-4">Batal</a>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    </div>
</div>

<?= $this->endSection() ?>
