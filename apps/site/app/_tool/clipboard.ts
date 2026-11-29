export const COPY_FAILED =
  "Couldn't copy. Select the text and copy it."

// True when the text reached the clipboard.
export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}
