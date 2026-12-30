import { useEffect } from 'react'
import { useThree } from '@react-three/fiber'

const DECIDE_PX = 8 // хуруу хэдэн px хөдөлсний дараа чиглэлийг шийдэх

// Утсан дээр 3D эргүүлэх, хуудас гүйлгэх хоёр тусдаа:
// хуруу хажуу тийш хөдөлбөл зөвхөн загвар эргэнэ, дээш доош бол зөвхөн хуудас гүйлгэгдэнэ.
// OrbitControls-ийн нэг хурууны эргүүлэлт хоёр чиглэлд зэрэг эргэдэг тул гүйлгэхтэй давхацдаг байсан.
// Хулгана (компьютер) ба хоёр хуруугаар томруулах нь OrbitControls-оороо хэвээр.
export function TouchRotate() {
  const { gl, controls } = useThree()
  useEffect(() => {
    if (!controls) return
    const el = gl.domElement.parentElement
    const touches = new Set()
    let drag = null // { id, x, y, az, mode: null | 'rotate' | 'scroll' }

    // capture: OrbitControls-оос өмнө ажиллаж, хуруугаар эргүүлэхийг унтраана
    const onDown = (e) => {
      if (e.pointerType !== 'touch') {
        controls.enableRotate = true
        return
      }
      controls.enableRotate = false
      touches.add(e.pointerId)
      drag = touches.size === 1 ? { id: e.pointerId, x: e.clientX, y: e.clientY, mode: null } : null
    }
    const onMove = (e) => {
      if (!drag || e.pointerId !== drag.id || drag.mode === 'scroll') return
      if (!drag.mode) {
        const dx = e.clientX - drag.x
        const dy = e.clientY - drag.y
        if (Math.hypot(dx, dy) < DECIDE_PX) return
        drag.mode = Math.abs(dx) > Math.abs(dy) ? 'rotate' : 'scroll'
        if (drag.mode === 'scroll') return
        drag.x = e.clientX
        drag.az = controls.getAzimuthalAngle()
        controls.dispatchEvent({ type: 'start' })
        return
      }
      controls.setAzimuthalAngle(drag.az - ((e.clientX - drag.x) / el.clientHeight) * Math.PI * 1.4)
      controls.update()
    }
    const onUp = (e) => {
      touches.delete(e.pointerId)
      if (!drag || e.pointerId !== drag.id) return
      if (drag.mode === 'rotate') controls.dispatchEvent({ type: 'end' })
      drag = null
    }
    // Эргүүлж эхэлсэн бол тэр хуруугаар хуудас гүйлгэгдэхгүй
    const onTouchMove = (e) => drag?.mode === 'rotate' && e.cancelable && e.preventDefault()

    el.addEventListener('pointerdown', onDown, true)
    el.addEventListener('touchmove', onTouchMove, { passive: false })
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    return () => {
      el.removeEventListener('pointerdown', onDown, true)
      el.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      controls.enableRotate = true
    }
  }, [gl, controls])
  return null
}
