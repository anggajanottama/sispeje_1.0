<?= $this->extend('layouts/main') ?>
<?= $this->section('content') ?>

<div class="row justify-content-center">
    <div class="col-lg-8">
        <div class="card">
            <div class="card-header">
                <h6 class="fw-semibold mb-0">Form Tambah Transaksi</h6>
            </div>
            <div class="card-body">
                <?php if (session()->getFlashdata('error')): ?>
                <div class="alert alert-danger"><?= esc(session()->getFlashdata('error')) ?></div>
                <?php endif; ?>

                <form method="post" action="<?= site_url('transaksi/baru') ?>" enctype="multipart/form-data">
                    <?= csrf_field() ?>
                    <div class="row g-3">
                        <div class="col-md-6">
                            <label class="form-label fw-semibold">Tahun Anggaran <span class="text-danger">*</span></label>
                            <select name="fiscal_year_id" id="fySelect" class="form-select" required onchange="loadSubKegiatan(this.value)">
                                <option value="">Pilih Tahun</option>
                                <?php foreach ($years as $y): ?>
                                <option value="<?= $y['id'] ?>" <?= ($activeFY['id'] ?? null) == $y['id'] ? 'selected' : '' ?>><?= esc($y['label']) ?></option>
                                <?php endforeach; ?>
                            </select>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label fw-semibold">Tanggal <span class="text-danger">*</span></label>
                            <input type="date" name="transaction_date" class="form-control" value="<?= date('Y-m-d') ?>" required>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label fw-semibold">Sub Kegiatan <span class="text-danger">*</span></label>
                            <select name="sub_kegiatan_id" id="skSelect" class="form-select" required>
                                <option value="">Pilih Sub Kegiatan</option>
                                <?php foreach ($subKegiatanList as $sk): ?>
                                <option value="<?= $sk['id'] ?>"><?= esc($sk['code'] . ' — ' . $sk['name']) ?></option>
                                <?php endforeach; ?>
                            </select>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label fw-semibold">Jenis Belanja <span class="text-danger">*</span></label>
                            <select name="predefined_item_id" class="form-select" required>
                                <option value="">Pilih Jenis Belanja</option>
                                <?php foreach ($predefinedItems as $pi): ?>
                                <option value="<?= $pi['id'] ?>"><?= esc(($pi['kode_rekening'] ? $pi['kode_rekening'] . ' — ' : '') . $pi['name']) ?></option>
                                <?php endforeach; ?>
                            </select>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label fw-semibold">Jumlah (Rp) <span class="text-danger">*</span></label>
                            <input type="number" name="amount" class="form-control" placeholder="0" min="0" step="any" required>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label fw-semibold">Arsip <small class="text-muted">(maks. 1 MB)</small></label>
                            <input type="file" name="archive" class="form-control" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx">
                        </div>
                        <div class="col-12">
                            <label class="form-label fw-semibold">Keterangan</label>
                            <textarea name="description" class="form-control" rows="2" placeholder="Deskripsi transaksi (opsional)"></textarea>
                        </div>
                        <div class="col-12 d-flex gap-2">
                            <button type="submit" class="btn btn-primary px-4">
                                <i class="bi bi-save me-1"></i> Simpan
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
<?= $this->section('scripts') ?>
<script>
const BASE_URL = '<?= site_url('') ?>';
function loadSubKegiatan(fyId) {
    if (!fyId) return;
    fetch(BASE_URL + 'sub-kegiatan?fy=' + fyId)
        .then(() => { window.location.href = BASE_URL + 'transaksi/baru?fy=' + fyId; });
}
</script>
<?= $this->endSection() ?>
