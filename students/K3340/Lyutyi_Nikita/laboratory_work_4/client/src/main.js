import { createApp } from 'vue'
import { createVuetify } from 'vuetify'
import {
  VAlert, VApp, VAppBar, VBtn, VCard, VChip, VDialog, VList, VListItem,
  VMain, VNavigationDrawer, VProgressLinear, VSelect, VTable, VTextarea, VTextField,
} from 'vuetify/components'
import { Ripple } from 'vuetify/directives'
import '@fontsource-variable/rubik'
import '@mdi/font/css/materialdesignicons.css'
import 'vuetify/styles'
import App from './App.vue'
import router from './router.js'
import './style.css'

const vuetify = createVuetify({
  components: {
    VAlert, VApp, VAppBar, VBtn, VCard, VChip, VDialog, VList, VListItem,
    VMain, VNavigationDrawer, VProgressLinear, VSelect, VTable, VTextarea, VTextField,
  },
  directives: { Ripple },
  theme: {
    defaultTheme: 'luch',
    themes: {
      luch: {
        dark: false,
        colors: {
          background: '#f3f5f7', surface: '#ffffff', primary: '#176951',
          secondary: '#38576b', error: '#ae3128',
        },
      },
    },
  },
})

createApp(App).use(vuetify).use(router).mount('#app')
