<?= $this->extend('layouts/main') ?>
<?= $this->section('content') ?>

<?php function rupiah($n) { return 'Rp ' . number_format((float)$n, 0, ',', '.'); } ?>
<?php $isAdmin = session()->get('role') === 'admin'; ?>

<!-- Filter + Tambah -->
<div class="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
    <form method="get" class="d-flex gap-2 align-items-center">
        <select name="fy" class="form-select form-select-sm" onchange="this.form.submit()">
            <?php foreach ($years as $y): ?>
            <option value="<?= $y['id'] ?>" <?= $selectedFyId == $y['id'] ? 'selected' : '' ?>><?= esc($y['label']) ?></option>
            <?php endforeach; ?>
        </select>
    </form>
    <?php if ($isAdmin): ?>
    <button class="btn btn-primary btn-sm" data-bs-toggle="modal" data-bs-target="#modalTambah">
        <i class="bi bi-plus-lg"></i> Tambah Sub Kegiatan
    </button>
    <?php endif; ?>
</div>

<!-- Table -->
<div class="card">
    <div class="card-header fw-semibold">Daftar Sub Kegiatan <?= $activeFY ? '— ' . esc($activeFY['label']) : '' ?></div>
    <div class="table-responsive">
        <table class="table table-hover mb-0">
            <thead class="table-light">
                <tr>
                    <th>Kode</th>
                    <th>Nama Sub Kegiatan</th>
                    <th class="text-end">Pagu (Rp)</th>
                    <th class="text-end">Realisasi (Rp)</th>
                    <th>Serapan</th>
                    <?php if ($isAdmin): ?><th class="text-center">Aksi</th><?php endif; ?>
                </tr>
            </thead>
            <tbody>
                <?php if (empty($items)): ?>
                <tr><td colspan="<?= $isAdmin ? 6 : 5 ?>" class="text-center text-muted py-4">Belum ada sub kegiatan</td></tr>
                <?php else: ?>
                <?php foreach ($items as $sk):
                    $pagu = (float)$sk['pagu'];
                    $real = (float)$sk['realisasi'];
                    $pct  = $pagu > 0 ? min(100, round($real / $pagu * 100)) : 0;
                ?>
                <tr>
                    <td><span class="badge bg-light text-dark border"><?= esc($sk['code']) ?></span></td>
                    <td>
                        <a href="<?= site_url('sub-kegiatan/' . $sk['id']) ?>" class="text-decoration-none fw-semibold"><?= esc($sk['name']) ?></a>
                        <?php if ($sk['description']): ?>
                        <div class="text-muted" style="font-size:.75rem"><?= esc(mb_substr($sk['description'], 0, 60)) ?></div>
                        <?php endif; ?>
                    </td>
                    <td class="text-end rupiah"><?= rupiah($pagu) ?></td>
                    <td class="text-end rupiah"><?= rupiah($real) ?></td>
                    <td style="min-width:120px">
                        <div class="d-flex align-items-center gap-2">
                            <div class="progress flex-grow-1" style="height:7px">
                                <div class="progress-bar <?= $pct >= 90 ? 'bg-danger' : ($pct >= 70 ? 'bg-warning' : 'bg-success') ?>" style="width:<?= $pct ?>%"></div>
                            </div>
                            <small><?= $pct ?>%</small>
                        </div>
                    </td>
                    <?php if ($isAdmin): ?>
                    <td class="text-center">
                        <div class="btn-group btn-group-sm">
                            <button class="btn btn-outline-info" title="Rincian Anggaran"
                                data-bs-toggle="modal" data-bs-target="#modalAnggaran"
                                data-id="<?= $sk['id'] ?>" data-name="<?= esc($sk['name']) ?>">
                                <i class="bi bi-list-ul"></i>
                            </button>
                            <button class="btn btn-outline-secondary" title="Edit"
                                data-bs-toggle="modal" data-bs-target="#modalEdit"
                                data-id="<?= $sk['id'] ?>" data-code="<?= esc($sk['code']) ?>"
                                data-name="<?= esc($sk['name']) ?>" data-desc="<?= esc($sk['description'] ?? '') ?>">
                                <i class="bi bi-pencil"></i>
                            </button>
                            <form method="post" action="<?= site_url('sub-kegiatan/' . $sk['id'] . '/hapus') ?>" class="d-inline"
                                onsubmit="return confirm('Hapus sub kegiatan ini?')">
                                <?= csrf_field() ?>
                                <button class="btn btn-outline-danger" title="Hapus"><i class="bi bi-trash"></i></button>
                            </form>
                        </div>
                    </td>
                    <?php endif; ?>
                </tr>
                <?php endforeach; ?>
                <?php endif; ?>
            </tbody>
        </table>
    </div>
</div>

<?php if ($isAdmin): ?>
<!-- Modal Tambah -->
<div class="modal fade" id="modalTambah" tabindex="-1">
    <div class="modal-dialog">
        <form method="post" action="<?= site_url('sub-kegiatan') ?>" class="modal-content">
            <?= csrf_field() ?>
            <div class="modal-header">
                <h6 class="modal-title fw-semibold">Tambah Sub Kegiatan</h6>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                <div class="mb-3">
                    <label class="form-label fw-semibold">Tahun Anggaran <span class="text-danger">*</span></label>
                    <select name="fiscal_year_id" class="form-select" required>
                        <?php foreach ($years as $y): ?>
                        <option value="<?= $y['id'] ?>" <?= $selectedFyId == $y['id'] ? 'selected' : '' ?>><?= esc($y['label']) ?></option>
                        <?php endforeach; ?>
                    </select>
                </div>
                <div class="mb-3">
                    <label class="form-label fw-semibold">Kode <span class="text-danger">*</span></label>
                    <input type="text" name="code" class="form-control" placeholder="1.02.01" required>
                </div>
                <div class="mb-3">
                    <label class="form-label fw-semibold">Nama Sub Kegiatan <span class="text-danger">*</span></label>
                    <input type="text" name="name" class="form-control" required>
                </div>
                <div class="mb-0">
                    <label class="form-label fw-semibold">Keterangan</label>
                    <textarea name="description" class="form-control" rows="2"></textarea>
                </div>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Batal</button>
                <button type="submit" class="btn btn-primary">Simpan</button>
            </div>
        </form>
    </div>
</div>

<!-- Modal Edit -->
<div class="modal fade" id="modalEdit" tabindex="-1">
    <div class="modal-dialog">
        <form method="post" id="formEdit" class="modal-content">
            <?= csrf_field() ?>
            <div class="modal-header">
                <h6 class="modal-title fw-semibold">Edit Sub Kegiatan</h6>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                <div class="mb-3">
                    <label class="form-label fw-semibold">Kode <span class="text-danger">*</span></label>
                    <input type="text" name="code" id="editCode" class="form-control" required>
                </div>
                <div class="mb-3">
                    <label class="form-label fw-semibold">Nama Sub Kegiatan <span class="text-danger">*</span></label>
                    <input type="text" name="name" id="editName" class="form-control" required>
                </div>
                <div class="mb-0">
                    <label class="form-label fw-semibold">Keterangan</label>
                    <textarea name="description" id="editDesc" class="form-control" rows="2"></textarea>
                </div>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Batal</button>
                <button type="submit" class="btn btn-primary">Perbarui</button>
            </div>
        </form>
    </div>
</div>

<!-- Modal Rincian Anggaran -->
<div class="modal fade" id="modalAnggaran" tabindex="-1">
    <div class="modal-dialog modal-lg">
        <form method="post" id="formAnggaran" class="modal-content">
            <?= csrf_field() ?>
            <div class="modal-header">
                <h6 class="modal-title fw-semibold">Rincian Anggaran — <span id="anggaranSkName"></span></h6>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                <p class="text-muted" style="font-size:.85rem">Isi pagu anggaran per jenis belanja. Kosongkan untuk tidak menyertakan.</p>
                <div id="anggaranItems">
                    <?php
                    $piModel = new \App\Models\PredefinedItemModel();
                    $allItems = $piModel->getAllOrdered();
                    foreach ($allItems as $pi): ?>
                    <div class="d-flex align-items-center gap-3 py-2 border-bottom">
                        <div class="flex-grow-1">
                            <?php if ($pi['kode_rekening']): ?>
                            <span class="badge bg-light text-dark border me-1"><?= esc($pi['kode_rekening']) ?></span>
                            <?php endif; ?>
                            <span style="font-size:.875rem"><?= esc($pi['name']) ?></span>
                        </div>
                        <input type="number" name="pagu_<?= $pi['id'] ?>" class="form-control form-control-sm"
                            style="width:160px" placeholder="0" min="0" step="any">
                    </div>
                    <?php endforeach; ?>
                </div>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Batal</button>
                <button type="submit" class="btn btn-primary">Simpan Anggaran</button>
            </div>
        </form>
    </div>
</div>
<?php endif; ?>

<?= $this->endSection() ?>
<?= $this->section('scripts') ?>
<script>
const BASE_URL = '<?= site_url('') ?>';
document.getElementById('modalEdit')?.addEventListener('show.bs.modal', function(e) {
    const btn = e.relatedTarget;
    document.getElementById('editCode').value = btn.dataset.code;
    document.getElementById('editName').value = btn.dataset.name;
    document.getElementById('editDesc').value  = btn.dataset.desc;
    document.getElementById('formEdit').action = BASE_URL + 'sub-kegiatan/' + btn.dataset.id + '/edit';
});
document.getElementById('modalAnggaran')?.addEventListener('show.bs.modal', function(e) {
    const btn = e.relatedTarget;
    document.getElementById('anggaranSkName').textContent = btn.dataset.name;
    document.getElementById('formAnggaran').action = BASE_URL + 'sub-kegiatan/' + btn.dataset.id + '/anggaran';
});
</script>
<?= $this->endSection() ?>
