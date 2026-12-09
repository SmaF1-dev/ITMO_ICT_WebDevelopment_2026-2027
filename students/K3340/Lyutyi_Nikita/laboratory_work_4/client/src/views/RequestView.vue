<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { get, list, save } from '../api.js'
import { canWrite } from '../auth.js'
import { deleteDialog } from '../deleteDialog.js'
import { date, employeeName, labelWithUnit, money, multiply } from '../format.js'
import { requestFields } from '../requestFields.js'
import { useLoad } from '../useLoad.js'
import DataGrid from '../components/DataGrid.vue'
import LoadStatus from '../components/LoadStatus.vue'
import RecordDialog from '../components/RecordDialog.vue'
import StateLabel from '../components/StateLabel.vue'

const id = useRoute().params.id
const router = useRouter()
const editor = ref(null)
const deleting = ref(false)
const requestDeletion = deleteDialog('requests', id, 'Удалить заявку № ' + id + '?', 'Все строки работ этой заявки тоже удалятся.')
const { data, loading, error, load } = useLoad(async () => {
  const [request, advertisers, services, employees, norms, materials] = await Promise.all([
    get('requests', id), list('advertisers'), list('services'), list('employees'), list('material-norms'), list('materials'),
  ])
  return { request, advertisers, services, employees, norms, materials }
})
const request = computed(() => data.value?.request)
const advertiser = computed(() => data.value?.advertisers.find((row) => row.id === request.value.advertiser))
const editable = computed(() => canWrite.value && request.value?.status === 'new')
const materials = computed(() => new Map((data.value?.materials || []).map((row) => [row.id, row])))
const normsByService = computed(() => {
  const grouped = new Map()
  for (const norm of data.value?.norms || []) {
    if (!grouped.has(norm.service)) grouped.set(norm.service, [])
    grouped.get(norm.service).push(norm)
  }
  return grouped
})

const columns = computed(() => [
  { key: 'service', title: 'Услуга' },
  { key: 'employee', title: 'Исполнитель' },
  { key: 'quantity', title: 'Объём', format: (row) => row.quantity + ' ' + row.service.unit },
  { key: 'agreed_unit_price', title: 'Согласованная цена', format: (row) => money(row.agreed_unit_price) },
  { key: 'cost', title: 'Стоимость', format: (row) => money(row.cost) },
  { key: 'materials', title: 'Материалы' },
  ...(editable.value ? [{ key: 'actions', title: 'Действия' }] : []),
])

function materialsFor(work) {
  return (normsByService.value.get(work.service.id) || []).map((norm) => {
    const material = materials.value.get(norm.material)
    return {
      id: norm.material,
      name: material?.name || '#' + norm.material,
      quantity: multiply(work.quantity, norm.quantity_per_unit),
      unit: material?.unit || '',
    }
  })
}

function editRequest() {
  const { advertiser, contact_person, contact_phone, contact_email } = request.value
  editor.value = {
    title: 'Редактировать заявку',
    fields: requestFields(data.value.advertisers),
    values: { advertiser, contact_person, contact_phone, contact_email },
    save: (values) => save('requests', values, id),
  }
}

function editWork(work = null) {
  const { services, employees } = data.value
  const fields = [
    {
      name: 'service', label: 'Услуга', items: services.map((row) => ({
        title: labelWithUnit(row.name, row.unit), value: row.id,
      })),
      change: (draft, service) => {
        draft.agreed_unit_price = services.find((row) => row.id === service)?.current_price ?? ''
      },
    },
    { name: 'employee', label: 'Исполнитель', items: employees.map((row) => ({ title: employeeName(row), value: row.id })) },
    { name: 'quantity', label: 'Количество', type: 'number', min: '0.001', step: '0.001' },
    { name: 'agreed_unit_price', label: 'Согласованная цена', type: 'number', min: '0', step: '0.01' },
  ]
  editor.value = {
    title: work ? 'Редактировать работу' : 'Добавить работу',
    fields,
    values: {
      service: work?.service.id ?? null,
      employee: work?.employee.id ?? null,
      quantity: work?.quantity ?? '',
      agreed_unit_price: work?.agreed_unit_price ?? '',
    },
    save: (values) => save('works', { ...values, request: Number(id) }, work?.id),
  }
}

function deleteWork(work) {
  editor.value = deleteDialog(
    'works', work.id, 'Удалить строку работ?',
    work.service.name + ', ' + work.quantity + ' ' + work.service.unit,
  )
}

function refresh() {
  editor.value = null
  return load()
}

onMounted(load)
</script>

<template>
  <RouterLink to="/requests" class="link back">Все заявки</RouterLink>
  <div class="page-head">
    <h1>Заявка № {{ id }}</h1>
    <div v-if="request" class="action-row">
      <StateLabel :status="request.status" />
      <v-btn v-if="editable" variant="outlined" color="primary" :disabled="loading" @click="editRequest">Редактировать</v-btn>
      <v-btn v-if="request.contract_id || (canWrite && Number(request.total) > 0)" color="primary"
        :to="{ path: '/documents', query: { request: id } }">Договор и оплата</v-btn>
      <v-btn v-if="canWrite" variant="text" color="error"
        :disabled="loading || Boolean(request.contract_id)" @click="deleting = true">Удалить заявку</v-btn>
    </div>
  </div>
  <LoadStatus :loading="loading" :error="error" @retry="load" />
  <template v-if="request">
    <v-card variant="outlined" class="panel">
      <dl class="details">
        <dt>Рекламодатель</dt>
        <dd><RouterLink class="link" :to="'/advertisers/' + request.advertiser">{{ advertiser?.name || '#' + request.advertiser }}</RouterLink></dd>
        <dt>Дата подачи</dt><dd>{{ date(request.submitted_at) }}</dd>
        <dt>Контактное лицо</dt><dd>{{ request.contact_person }}</dd>
        <dt>Телефон</dt><dd>{{ request.contact_phone }}</dd>
        <dt>Электронная почта</dt><dd>{{ request.contact_email }}</dd>
      </dl>
    </v-card>
    <section aria-labelledby="works-title">
      <div class="section-head">
        <h2 id="works-title">Строки работ</h2>
        <div class="action-row">
          <strong class="summary">Итого {{ money(request.total) }}</strong>
          <v-btn v-if="editable" color="primary"
            :disabled="loading || !data.services.length || !data.employees.length" @click="editWork()">Добавить работу</v-btn>
        </div>
      </div>
      <p v-if="request.contract_id" class="note">
        Заявка закрыта для изменений после заключения договора.
        <span v-if="canWrite">Чтобы удалить заявку, сначала удалите её документы.</span>
      </p>
      <p v-else-if="editable && (!data.services.length || !data.employees.length)" class="note">
        Для работ нужны записи в <RouterLink to="/services" class="link">прайс-листе</RouterLink> и справочнике
        <RouterLink to="/employees" class="link">сотрудников</RouterLink>.
      </p>
      <DataGrid :rows="request.works" :columns="columns" empty="В заявке пока нет работ.">
        <template #cell-service="{ row }"><RouterLink :to="'/services/' + row.service.id" class="link">{{ row.service.name }}</RouterLink></template>
        <template #cell-employee="{ row }">
          <strong>{{ employeeName(row.employee) }}</strong><br>
          {{ row.employee.phone }}<br>{{ row.employee.email }}
        </template>
        <template #cell-materials="{ row }">
          <div v-for="material in materialsFor(row)" :key="material.id">
            {{ material.name }}: {{ material.quantity }} {{ material.unit }}
          </div>
          <span v-if="!normsByService.has(row.service.id)">Нет норм</span>
        </template>
        <template #cell-actions="{ row }">
          <v-btn variant="text" color="primary" size="small" :disabled="loading" @click="editWork(row)">Изменить</v-btn>
          <v-btn variant="text" color="error" size="small" :disabled="loading" @click="deleteWork(row)">Удалить</v-btn>
        </template>
      </DataGrid>
    </section>
  </template>
  <RecordDialog v-if="editor" v-bind="editor" @close="editor = null" @saved="refresh" />
  <RecordDialog v-if="deleting" v-bind="requestDeletion" @close="deleting = false" @saved="router.replace('/requests')" />
</template>
