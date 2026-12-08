import axios from 'axios'

const api = axios.create({ baseURL: '/api/', timeout: 5000 })

export async function getWarriorData() {
  const [warriors, professions, skills] = await Promise.all([
    api.get('warriors/'),
    api.get('professions/'),
    api.get('skills/'),
  ])

  return {
    warriors: warriors.data,
    professions: professions.data,
    skills: skills.data,
  }
}

export async function createWarrior(warrior) {
  const { data } = await api.post('warriors/', warrior)
  return data
}
