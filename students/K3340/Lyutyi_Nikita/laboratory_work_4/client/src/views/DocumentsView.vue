<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { api, list, save } from '../api.js'
import { canWrite } from '../auth.js'
import { deleteDialog } from '../deleteDialog.js'
import { date, day, money, today } from '../format.js'
import { useLoad } from '../useLoad.js'
import DataGrid from '../components/DataGrid.vue'
import LoadStatus from '../components/LoadStatus.vue'
import RecordDialog from '../components/RecordDialog.vue'

const route = useRoute()
const filter = computed(() => Number(route.query.request) || null)
const editor = ref(null)
const { data, error, loading, load } = useLoad(async () => {
  const [requests, contracts, orders, advertisers] = await Promise.all([
    list('requests'), list('contracts'), list('payment-orders'), list('advertisers'),
  ])
  return { requests, contracts, orders, advertisers }
}, { requests: [], contracts: [], orders: [], advertisers: [] })

const byRequest = computed(() => new Map(data.value.requests.map((row) => [row.id, row])))
const byContract = computed(() => new Map(data.value.contracts.map((row) => [row.id, row])))
const byAdvertiser = computed(() => new Map(data.value.advertisers.map((row) => [row.id, row.name])))
const orderedContracts = computed(() => new Set(data.value.orders.map((row) => row.contract)))
const contracts = computed(() => data.value.contracts.filter((row) => !filter.value || row.request === filter.value))
const orders = computed(() => data.value.orders.filter((row) => !filter.value || byContract.value.get(row.contract)?.request === filter.value))
const available = computed(() => data.value.requests.filter((row) =>
  row.status === 'new' && Number(row.total) > 0 && (!filter.value || row.id === filter.value)))
const eligible = computed(() => contracts.value.filter((row) => !orderedContracts.value.has(row.id)))
const contractsColumns = computed(() => [
  { key: 'contract_number', title: 'Номер договора' },
  { key: 'request', title: 'Заявка' },
  { key: 'signed_at', title: 'Дата подписания', format: (row) => date(row.signed_at) },
  { key: 'terms', title: 'Условия' },
  ...(canWrite.value ? [{ key: 'actions', title: 'Действия' }] : []),
])
const ordersColumns = computed(() => [
  { key: 'document_number', title: 'Номер поручения' },
  { key: 'contract', title: 'Договор', format: (row) => byContract.value.get(row.contract)?.contract_number },
  { key: 'issued_at', title: 'Дата выставления', format: (row) => date(row.issued_at) },
  { key: 'amount_due', title: 'Сумма', format: (row) => money(row.amount_due) },
  { key: 'paid_at', title: 'Оплата' },
  ...(canWrite.value ? [{ key: 'actions', title: 'Действия' }] : []),
])

function createContract() {
  const entries = available.value
  const requestId = entries.length === 1 ? entries[0].id : null
  const items = entries.map((row) => ({
    value: row.id,
    title: '№ ' + row.id + ' / ' + (byAdvertiser.value.get(row.advertiser) || '') + ' / ' + money(row.total),
  }))
  editor.value = {
    title: 'Оформить договор',
    fields: [
      { name: 'request', label: 'Заявка', items, wide: true },
      { name: 'contract_number', label: 'Номер договора', maxlength: 50 },
      { name: 'signed_at', label: 'Дата подписания', type: 'date', min: day(byRequest.value.get(requestId)?.submitted_at) },
      { name: 'terms', label: 'Условия договора', type: 'textarea', required: false },
    ],
    values: { request: requestId, contract_number: '', signed_at: today(), terms: '' },
    save: (values) => save('contracts', values),
  }
}

function createOrder() {
  const entries = eligible.value
  const contractId = entries.length === 1 ? entries[0].id : null
  const totalFor = (id) => money(byRequest.value.get(byContract.value.get(id)?.request)?.total)
  editor.value = {
    title: 'Выставить платёжное поручение',
    fields: [
      {
        name: 'contract', label: 'Договор', wide: true,
        items: entries.map((row) => ({ title: row.contract_number, value: row.id })),
        change: (draft, id) => { draft.amount = totalFor(id) },
      },
      { name: 'document_number', label: 'Номер поручения', maxlength: 50 },
      { name: 'issued_at', label: 'Дата выставления', type: 'date', min: byContract.value.get(contractId)?.signed_at },
      { name: 'amount', label: 'Сумма по заявке', disabled: true, required: false, wide: true },
    ],
    values: { contract: contractId, document_number: '', issued_at: today(), amount: totalFor(contractId) },
    save: ({ contract, document_number, issued_at }) => save('payment-orders', { contract, document_number, issued_at }),
  }
}

function markPaid(order) {
  editor.value = {
    title: 'Подтвердить полную оплату',
    message: 'Поручение № ' + order.document_number + ', сумма ' + money(order.amount_due) + '.',
    fields: [{ name: 'paid_at', label: 'Дата оплаты', type: 'date', min: order.issued_at, wide: true }],
    values: { paid_at: today() },
    button: 'Подтвердить',
    save: (values) => api.post('/api/payment-orders/' + order.id + '/mark-paid/', values),
  }
}

function deleteContract(contract) {
  editor.value = deleteDialog('contracts', contract.id, 'Удалить договор № ' + contract.contract_number + '?')
}

function unmarkPaid(order) {
  editor.value = {
    title: 'Снять отметку об оплате?',
    message: 'Поручение № ' + order.document_number + ' останется в списке. Оплата исчезнет из отчётов.',
    button: 'Снять отметку',
    color: 'error',
    save: () => api.post('/api/payment-orders/' + order.id + '/unmark-paid/'),
  }
}

function deleteOrder(order) {
  editor.value = deleteDialog(
    'payment-orders', order.id, 'Удалить поручение № ' + order.document_number + '?',
    'Заявка вернётся в состояние "Договор заключён". Если поручение оплачено, оплата исчезнет из отчётов.',
  )
}

function refresh() {
  editor.value = null
  return load()
}

onMounted(load)
</script>

<template>
  <RouterLink v-if="filter" :to="'/requests/' + filter" class="link back">К заявке № {{ filter }}</RouterLink>
  <div class="page-head">
    <h1>Договоры и платежи</h1>
    <RouterLink v-if="filter" to="/documents" class="link">Все документы</RouterLink>
  </div>
  <LoadStatus :loading="loading" :error="error" @retry="load" />
  <section class="mb-5" aria-labelledby="contracts-title">
    <div class="section-head">
      <h2 id="contracts-title">Договоры</h2>
      <v-btn v-if="canWrite" color="primary" variant="outlined"
        :disabled="loading || !available.length" @click="createContract">Оформить договор</v-btn>
    </div>
    <p v-if="canWrite && !available.length && !loading" class="note">
      Для оформления нужна заявка без договора с положительной стоимостью работ.
    </p>
    <p v-if="canWrite && contracts.some((row) => orderedContracts.has(row.id))" class="note">
      Чтобы удалить договор с поручением, сначала удалите поручение.
    </p>
    <DataGrid :rows="contracts" :columns="contractsColumns" empty="Договоров пока нет.">
      <template #cell-request="{ row }">
        <RouterLink :to="'/requests/' + row.request" class="link">№ {{ row.request }}</RouterLink>
      </template>
      <template #cell-actions="{ row }">
        <v-btn color="error" variant="text" size="small" :disabled="loading || orderedContracts.has(row.id)"
          @click="deleteContract(row)">Удалить договор</v-btn>
      </template>
    </DataGrid>
  </section>
  <section aria-labelledby="payments-title">
    <div class="section-head">
      <h2 id="payments-title">Платёжные поручения</h2>
      <v-btn v-if="canWrite" color="primary" variant="outlined"
        :disabled="loading || !eligible.length" @click="createOrder">Выставить поручение</v-btn>
    </div>
    <DataGrid :rows="orders" :columns="ordersColumns" empty="Поручений пока нет.">
      <template #cell-paid_at="{ row }">
        <v-chip :color="row.is_paid ? 'green-darken-3' : 'amber-darken-4'" variant="tonal" size="small">
          {{ row.is_paid ? 'Оплачено ' + date(row.paid_at) : 'Ожидает оплаты' }}
        </v-chip>
      </template>
      <template #cell-actions="{ row }">
        <v-btn v-if="!row.is_paid" color="primary" variant="text" size="small" :disabled="loading"
          @click="markPaid(row)">Подтвердить оплату</v-btn>
        <v-btn v-else color="error" variant="text" size="small" :disabled="loading"
          @click="unmarkPaid(row)">Снять отметку об оплате</v-btn>
        <v-btn color="error" variant="text" size="small" :disabled="loading" @click="deleteOrder(row)">Удалить поручение</v-btn>
      </template>
    </DataGrid>
  </section>
  <RecordDialog v-if="editor" v-bind="editor" @close="editor = null" @saved="refresh" />
</template>
