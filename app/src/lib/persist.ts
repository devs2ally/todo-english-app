// 브라우저에 "이 앱의 저장소는 함부로 지우지 말아 달라"고 요청한다(A).
// 허락 여부는 브라우저가 정한다. 거절돼도 앱은 그대로 동작한다.
export async function requestPersistentStorage(): Promise<boolean> {
  try {
    if (!navigator.storage?.persist) return false
    if (await navigator.storage.persisted()) return true
    return await navigator.storage.persist()
  } catch {
    return false
  }
}
