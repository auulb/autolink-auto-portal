<template>
  <div class="manage">
    <div class="page-head">
      <div>
        <h1>产品管理</h1>
        <p>维护官网产品展示内容，保存后前台立即同步</p>
      </div>
      <el-button type="primary" :icon="Plus" @click="openCreate">新增产品</el-button>
    </div>

    <div class="card table-card">
      <div class="toolbar">
        <el-input v-model="keyword" placeholder="搜索名称 / 型号" clearable style="width: 260px">
          <template #prefix><el-icon><Search /></el-icon></template>
        </el-input>
        <el-select v-model="category" placeholder="全部分类" clearable style="width: 180px">
          <el-option label="电动拖车钩" value="hitch" />
          <el-option label="汽车线束" value="harness" />
          <el-option label="电控产品" value="controller" />
        </el-select>
        <span class="count">共 {{ filtered.length }} 条</span>
      </div>

      <el-table :data="filtered" stripe style="width: 100%" size="default">
        <el-table-column prop="model" label="型号" width="120">
          <template #default="{ row }"><strong>{{ row.model }}</strong></template>
        </el-table-column>
        <el-table-column prop="name" label="产品名称" min-width="180" />
        <el-table-column label="分类" width="130">
          <template #default="{ row }">
            <el-tag size="small" :type="categoryTag(row.category)">{{ categoryLabel(row.category) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="110">
          <template #default="{ row }">
            <el-tag size="small" :type="row.status === 'online' ? 'success' : 'info'">
              {{ row.status === 'online' ? '在售' : '下架' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="views" label="浏览量" width="100" sortable />
        <el-table-column prop="createdAt" label="更新日期" width="120" />
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" :icon="Edit" @click="openEdit(row)">编辑</el-button>
            <el-button link :type="row.status === 'online' ? 'warning' : 'success'" @click="toggleStatus(row)">
              {{ row.status === 'online' ? '下架' : '上架' }}
            </el-button>
            <el-button link type="danger" :icon="Delete" @click="remove(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-dialog v-model="dialogVisible" :title="editing ? '编辑产品' : '新增产品'" width="640px" top="4vh" destroy-on-close>
      <el-form :model="form" label-width="90px" class="product-form">
        <el-row :gutter="16">
          <el-col :span="12"><el-form-item label="产品名称" required><el-input v-model="form.name" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="型号" required><el-input v-model="form.model" /></el-form-item></el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="分类">
              <el-select v-model="form.category" style="width: 100%">
                <el-option label="电动拖车钩" value="hitch" />
                <el-option label="汽车线束" value="harness" />
                <el-option label="电控产品" value="controller" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12"><el-form-item label="图标"><el-input v-model="form.icon" placeholder="emoji，如 🔗" /></el-form-item></el-col>
        </el-row>
        <el-form-item label="宣传语"><el-input v-model="form.subtitle" /></el-form-item>
        <el-form-item label="产品介绍"><el-input v-model="form.description" type="textarea" :rows="3" /></el-form-item>
        <el-form-item label="产品特性">
          <el-input v-model="form.featuresText" placeholder="多个特性用逗号分隔" />
        </el-form-item>
        <el-form-item label="应用场景">
          <el-input v-model="form.applicationsText" placeholder="多个场景用逗号分隔" />
        </el-form-item>
        <el-form-item label="技术参数">
          <el-input v-model="form.specsText" type="textarea" :rows="3" placeholder="每行一条，格式：参数名: 参数值" />
        </el-form-item>
        <el-row :gutter="16">
          <el-col :span="8"><el-form-item label="主题色"><el-color-picker v-model="form.color" /></el-form-item></el-col>
          <el-col :span="8"><el-form-item label="在售"><el-switch v-model="form.online" /></el-form-item></el-col>
          <el-col :span="8"><el-form-item label="首页推荐"><el-switch v-model="form.featured" /></el-form-item></el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submit">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { Plus, Edit, Delete, Search } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { usePortalStore } from '@/stores'
import type { Product, ProductCategory } from '@/types'
import { CATEGORY_LABEL } from '@/types'

const store = usePortalStore()
const keyword = ref('')
const category = ref('')
const dialogVisible = ref(false)
const editing = ref(false)

interface FormShape {
  id: string
  name: string
  model: string
  category: ProductCategory
  icon: string
  subtitle: string
  description: string
  featuresText: string
  applicationsText: string
  specsText: string
  color: string
  online: boolean
  featured: boolean
}

function blankForm(): FormShape {
  return {
    id: '', name: '', model: '', category: 'hitch', icon: '🔗',
    subtitle: '', description: '', featuresText: '', applicationsText: '',
    specsText: '', color: '#1d6fe0', online: true, featured: false,
  }
}

const form = reactive<FormShape>(blankForm())

const filtered = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  return store.products.filter((p) => {
    const matchKw = !kw || [p.name, p.model].some((v) => v.toLowerCase().includes(kw))
    const matchCat = !category.value || p.category === category.value
    return matchKw && matchCat
  })
})

function openCreate() {
  editing.value = false
  Object.assign(form, blankForm())
  dialogVisible.value = true
}

function openEdit(row: Product) {
  editing.value = true
  Object.assign(form, {
    id: row.id, name: row.name, model: row.model, category: row.category, icon: row.icon,
    subtitle: row.subtitle, description: row.description,
    featuresText: row.features.join('，'),
    applicationsText: row.applications.join('，'),
    specsText: row.specs.map((s) => `${s.label}: ${s.value}`).join('\n'),
    color: row.color, online: row.status === 'online', featured: row.featured,
  })
  dialogVisible.value = true
}

function submit() {
  if (!form.name.trim() || !form.model.trim()) {
    ElMessage.warning('请填写产品名称和型号')
    return
  }
  const specs = form.specsText
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [label, ...rest] = line.split(/[:：]/)
      return { label: label.trim(), value: rest.join(':').trim() }
    })

  const payload: Product = {
    id: form.id || `P-${Date.now().toString().slice(-6)}`,
    name: form.name.trim(),
    model: form.model.trim(),
    category: form.category,
    icon: form.icon || '🔗',
    subtitle: form.subtitle.trim(),
    description: form.description.trim(),
    features: form.featuresText.split(/[,，]/).map((s) => s.trim()).filter(Boolean),
    applications: form.applicationsText.split(/[,，]/).map((s) => s.trim()).filter(Boolean),
    specs,
    color: form.color,
    status: form.online ? 'online' : 'offline',
    featured: form.featured,
    views: store.productById(form.id)?.views ?? 0,
    createdAt: store.productById(form.id)?.createdAt ?? new Date().toISOString().slice(0, 10),
  }
  store.saveProduct(payload)
  dialogVisible.value = false
  ElMessage.success(editing.value ? '产品已更新' : '产品已创建')
}

function toggleStatus(row: Product) {
  store.saveProduct({ ...row, status: row.status === 'online' ? 'offline' : 'online' })
  ElMessage.success('状态已更新')
}

async function remove(row: Product) {
  try {
    await ElMessageBox.confirm(`确定删除产品「${row.name}」？此操作不可恢复。`, '删除确认', { type: 'warning' })
    store.deleteProduct(row.id)
    ElMessage.success('已删除')
  } catch { /* cancelled */ }
}

const categoryLabel = (key: string) => CATEGORY_LABEL[key] || '其他'
const categoryTag = (key: string) => (key === 'hitch' ? 'primary' : key === 'harness' ? 'warning' : 'success')
</script>

<style scoped>
.page-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
.page-head h1 { font-size: 24px; margin: 0 0 4px; }
.page-head p { color: var(--muted); margin: 0; font-size: 13px; }
.table-card { padding: 18px; }
.toolbar { display: flex; gap: 12px; align-items: center; margin-bottom: 16px; flex-wrap: wrap; }
.count { color: var(--muted); font-size: 12px; margin-left: auto; }
.product-form { max-height: 62vh; overflow-y: auto; padding-right: 6px; }
:deep(.el-table) { border-radius: 8px; overflow: hidden; }
@media (max-width: 700px) { .page-head { flex-direction: column; align-items: flex-start; gap: 12px; } }
</style>
