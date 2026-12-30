(() => {
  const standalone = matchMedia('(display-mode: standalone)')
  const guide = document.getElementById('installGuide')
  const buttons = document.querySelectorAll('[data-install]')
  const confirm = document.getElementById('installConfirm')
  const message = document.getElementById('installHint')
  const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  let promptEvent, installed = false
  function update() {
    const hide = installed || standalone.matches || navigator.standalone === true
    for (const button of buttons) button.hidden = hide
    if (hide && guide.open) guide.close()
    confirm.hidden = !promptEvent || hide
    document.getElementById('installSteps').hidden = !confirm.hidden
  }
  window.addEventListener('beforeinstallprompt', event => {
    if (apple) return
    event.preventDefault()
    promptEvent = event
    update()
  })
  window.addEventListener('appinstalled', () => {
    installed = true
    promptEvent = null
    update()
  })
  standalone.addEventListener('change', update)
  for (const button of buttons) button.onclick = () => {
    message.textContent = ''
    document.getElementById('installApple').open = apple
    document.getElementById('installChrome').open = !apple
    update()
    guide.showModal()
  }
  confirm.onclick = async () => {
    if (!promptEvent) return
    const request = promptEvent
    promptEvent = null
    confirm.disabled = true
    try {
      await request.prompt()
      if ((await request.userChoice).outcome === 'accepted') guide.close()
      else message.textContent = '설치를 취소했습니다. 브라우저 메뉴에서도 설치할 수 있어요.'
    } catch {
      message.textContent = '브라우저 메뉴에서 설치해 주세요.'
    } finally {
      confirm.disabled = false
      update()
    }
  }
  update()
  if ('serviceWorker' in navigator && window.isSecureContext) {
    navigator.serviceWorker.register('./sw.js', {scope:'./', updateViaCache:'none'})
      .catch(() => console.warn('오프라인 안내를 등록하지 못했습니다.'))
  }
})()
