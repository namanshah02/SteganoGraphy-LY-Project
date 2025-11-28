import axios from 'axios'

const API_BASE_URL = '/api'

export const getUser = async () => {
  const response = await axios.get(`${API_BASE_URL}/user`)
  return response.data
}

export const encryptStegastamp = async (coverImage, secretText, key) => {
  const formData = new FormData()
  formData.append('cover_image', coverImage)
  formData.append('secret_text', secretText)
  formData.append('key', key)

  const response = await axios.post(`${API_BASE_URL}/encrypt/stegastamp`, formData, {
    responseType: 'blob',
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })

  return response.data
}

export const decryptStegastamp = async (stegoImage, key) => {
  const formData = new FormData()
  formData.append('stego_image', stegoImage)
  formData.append('key', key)

  const response = await axios.post(`${API_BASE_URL}/decrypt/stegastamp`, formData)
  return response.data
}

export const encryptCoverless = async (secretText, key) => {
  const formData = new FormData()
  formData.append('secret_text', secretText)
  formData.append('key', key)

  const response = await axios.post(`${API_BASE_URL}/encrypt/coverless`, formData, {
    responseType: 'blob',
  })

  return response.data
}

export const decryptCoverless = async (generatedImage, key) => {
  const formData = new FormData()
  formData.append('generated_image', generatedImage)
  formData.append('key', key)

  const response = await axios.post(`${API_BASE_URL}/decrypt/coverless`, formData)
  return response.data
}

export const encryptText = async (secretText, carrierText, key) => {
  const response = await axios.post(`${API_BASE_URL}/encrypt/text`, {
    secret_text: secretText,
    carrier_text: carrierText,
    key: key
  })
  return response.data
}

export const decryptText = async (stegoText, key) => {
  const response = await axios.post(`${API_BASE_URL}/decrypt/text`, {
    stego_text: stegoText,
    key: key
  })
  return response.data
}

export const encryptVideo = async (video, secretText, key) => {
  const formData = new FormData()
  formData.append('video', video)
  formData.append('secret_text', secretText)
  formData.append('key', key)

  const response = await axios.post(`${API_BASE_URL}/encrypt/video`, formData, {
    responseType: 'blob',
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })

  return response.data
}

export const decryptVideo = async (video, key) => {
  const formData = new FormData()
  formData.append('video', video)
  formData.append('key', key)

  const response = await axios.post(`${API_BASE_URL}/decrypt/video`, formData)
  return response.data
}

export const encryptTextLLM = async (secretText, key, category = 'Travel') => {
  const response = await axios.post(`${API_BASE_URL}/encrypt/text-llm`, {
    secret_text: secretText,
    key: key,
    category: category
  })
  return response.data
}

export const decryptTextLLM = async (stegoText, key) => {
  const response = await axios.post(`${API_BASE_URL}/decrypt/text-llm`, {
    stego_text: stegoText,
    key: key
  })
  return response.data
}
