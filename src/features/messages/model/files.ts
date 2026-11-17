export const MAX_FILE_MB = 20
export const MAX_ATTACHMENTS = 5
export const MAX_MESSAGE_LENGTH = 4000
export const ACCEPTED_FILES = '.pdf,.jpg,.jpeg,.png,.heic,application/pdf,image/jpeg,image/png,image/heic'

const ALLOWED = /\.(pdf|jpe?g|png|heic)$/i

export function fileProblem(file: File) {
  if (!ALLOWED.test(file.name)) return 'Please attach a PDF, JPG, PNG or HEIC file.'
  if (file.size > MAX_FILE_MB * 1024 * 1024) return `This file is larger than ${MAX_FILE_MB} MB.`
  return null
}
