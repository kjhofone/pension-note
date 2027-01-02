(() => {
  const standalone = matchMedia('(display-mode: standalone)')
  const guide = document.getElementById('installGuide')
  const buttons = document.querySelectorAll('[data-install]')
  const confirm = document.getElementById('installConfirm')
  const message = document.getElementById('installHint')
  const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  const kakao = /KAKAOTALK/i.test(navigator.userAgent)
  const android = /Android/i.test(navigator.userAgent)
  const reminder = 'pension-note.install.next'
  function remember(when) {
    try { localStorage.setItem(reminder, String(when)) } catch {}
  }
  function shouldOffer() {
    if (location.search || location.hash || typeof guide.showModal !== 'function') return false
    try { return Date.now() >= Number(localStorage.getItem(reminder)) } catch { return false }
  }
  document.getElementById('installKakao').hidden = !kakao
  document.getElementById('externalBrowser').textContent = apple ? 'Safari로 열기' : '다른 브라우저로 열기 → Chrome'
  document.getElementById('installApple').hidden = kakao || !apple
  document.getElementById('installChrome').hidden = kakao || apple
  document.getElementById('mobileInstall').hidden = !android
  document.getElementById('desktopInstall').hidden = android
  document.getElementById('installSkip').onclick = () => guide.close()
  document.getElementById('installNever').onclick = () => {
    remember(Infinity)
    guide.close()
  }
  let promptEvent, installed = false
  function update() {
    const hide = installed || standalone.matches || navigator.standalone === true
    for (const button of buttons) button.hidden = hide
    if (hide && guide.open) guide.close()
    confirm.hidden = !promptEvent || hide
    document.getElementById('installSteps').hidden = !confirm.hidden
  }
  window.addEventListener('beforeinstallprompt', event => {
    if (apple || kakao) return
    event.preventDefault()
    promptEvent = event
    update()
  })
  window.addEventListener('appinstalled', () => {
    remember(Infinity)
    installed = true
    promptEvent = null
    update()
  })
  standalone.addEventListener('change', update)
  function openGuide() {
    message.textContent = ''
    update()
    if (!installed && !standalone.matches && !navigator.standalone && !guide.open) guide.showModal()
  }
  for (const button of buttons) button.onclick = openGuide
  if (standalone.matches || navigator.standalone) remember(Infinity)
  else if (shouldOffer() && !document.querySelector('dialog[open]')) {
    openGuide()
    remember(Date.now() + 7 * 86400000)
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
  setupUpdates()
  function setupUpdates() {
    const current = Number(document.querySelector('meta[name="app-build"]').content)
    const dialog = document.getElementById('appUpdate')
    const status = document.getElementById('releaseStatus')
    const apply = document.getElementById('applyUpdate')
    const dismiss = document.getElementById('dismissUpdate')
    const more = document.querySelector('nav a[href="#more"]')
    const entries = Array.from(buttons, install => {
      const button = document.createElement('button')
      button.type = 'button'
      button.className = 'checkUpdate'
      button.setAttribute('aria-haspopup','dialog')
      button.onclick = () => {
        dialog.showModal()
        check()
      }
      install.after(button)
      return button
    })
    let latest = current, checking = false, checkedAt = 0, session = 0
    dialog.addEventListener('close', () => session++)
    document.getElementById('installedVersion').textContent = '현재 버전 · '+current
    dismiss.onclick = () => dialog.close()
    function renderVersion() {
      const available = latest > current
      for (const entry of entries) {
        entry.textContent = available ? '새 버전 '+latest+' 업데이트  ›' : '앱 업데이트 확인  ›'
      }
      more.classList.toggle('newVersion',available)
      more.setAttribute('aria-label',available ? '더보기, 새 버전 있음' : '더보기')
      dismiss.textContent = available ? '나중에' : '닫기'
    }
    function safeToReload() {
      return window.dispatchEvent(new Event('pension:before-update',{cancelable:true}))
    }
    async function check(install = false) {
      if (checking) return
      checking = true
      const opened = session
      checkedAt = Date.now()
      apply.hidden = true
      status.textContent = '최신 버전을 확인하고 있어요.'
      const controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(),10000)
      try {
        const url = new URL('./index.html',location.href)
        url.searchParams.set('check',checkedAt)
        const response = await fetch(url,{cache:'no-store',signal:controller.signal,referrerPolicy:'no-referrer'})
        if (!response.ok) throw Error()
        const html = await response.text()
        const version = Number(html.match(/<meta name="app-build" content="(\d+)">/)?.[1])
        if (!Number.isSafeInteger(version) || version < latest) throw Error()
        const confirmed = version === latest
        latest = version
        renderVersion()
        if (latest === current) {
          status.textContent = '최신 버전을 사용 중입니다.'
        } else if (!safeToReload()) {
          status.textContent = '저장되지 않은 기록이 있어요. 저장을 완료한 뒤 다시 확인하세요.'
        } else if (install && confirmed && opened === session && dialog.open && !document.hidden) {
          url.pathname = location.pathname
          url.search = '?updated='+latest
          url.hash = location.hash
          location.replace(url)
        } else {
          status.textContent = '버전 '+latest+'을 사용할 수 있어요. 업데이트하면 앱이 다시 열리고 임시 시뮬레이션 설정은 초기화됩니다.'
          apply.hidden = false
        }
      } catch {
        status.textContent = '버전을 확인하지 못했어요. 인터넷 연결을 확인하고 다시 시도하세요.'
        apply.hidden = false
        apply.textContent = '다시 확인'
        apply.onclick = () => check()
        return
      } finally {
        clearTimeout(timeout)
        checking = false
      }
      apply.textContent = '지금 업데이트'
      apply.onclick = () => check(true)
    }
    renderVersion()
    if (/^\?updated=\d+$/.test(location.search)) {
      const expected = Number(location.search.slice(9))
      history.replaceState(history.state,'',location.pathname+location.hash)
      status.textContent = current >= expected ? '업데이트를 완료했습니다.' : '업데이트가 반영되지 않았어요. 잠시 후 다시 확인하세요.'
      dialog.showModal()
      checkedAt = Date.now()
    }
    function resume() {
      if (!document.hidden && !dialog.open && Date.now()-checkedAt > 60000) check()
    }
    document.addEventListener('visibilitychange',resume)
    window.addEventListener('pageshow',resume)
    window.addEventListener('online',() => { if (!dialog.open) check() })
    resume()
  }
  if ('serviceWorker' in navigator && window.isSecureContext) {
    navigator.serviceWorker.register('./sw.js', {scope:'./', updateViaCache:'none'})
      .catch(() => console.warn('오프라인 안내를 등록하지 못했습니다.'))
  }
})()
