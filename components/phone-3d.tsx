"use client"

/**
 * Interactive 3D Smartphone Showcase (Three.js + Draco GLB + VideoTexture)
 * 3D Model: "Apple iPhone 15 Pro Max Black" by polyman (https://sketchfab.com/Polyman_3D)
 * Licensed under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/)
 */

import { useEffect, useRef, useState } from "react"
import * as THREE from "three"
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js"
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js"
import { Pause, Play, Rotate3d } from "lucide-react"

const SCREEN_MESH_NAME = "xXDHkMplTIDAXLN"
const PRESERVED_MATERIALS = new Set([
  "zFdeDaGNRwzccye",
  "ujsvqBWRMnqdwPx",
  "hUlRcbieVuIiOXG",
  "jlzuBkUzuJqgiAK",
  "xNrofRCqOXXHVZt",
  "pIJKfZsazmcpEiU",
])

function createStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer)
  pmrem.compileEquirectangularShader()

  const envScene = new THREE.Scene()
  envScene.background = new THREE.Color(0x0b0d10)

  const addPanel = (
    color: number,
    intensity: number,
    pos: [number, number, number],
    rot: [number, number, number],
    size: [number, number]
  ) => {
    const geo = new THREE.PlaneGeometry(size[0], size[1])
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    })
    const mesh = new THREE.Mesh(geo, mat)
    mesh.position.set(pos[0], pos[1], pos[2])
    mesh.rotation.set(rot[0], rot[1], rot[2])
    envScene.add(mesh)
  }

  // Soft studio softboxes for crisp brushed-titanium edge reflections
  addPanel(0xffffff, 2.8, [-6.5, 2.2, 3.2], [0, Math.PI / 2.4, 0], [5.5, 9])
  addPanel(0xdce7f5, 2.3, [6.8, 1.4, 2.5], [0, -Math.PI / 2.3, 0], [5.5, 9])
  addPanel(0xf4f7fb, 2.6, [0, 7.5, 2.8], [Math.PI / 2.3, 0, 0], [8, 5])
  addPanel(0x9fb0c2, 1.6, [0, 0.5, -7.5], [0, 0, 0], [10, 8])
  addPanel(0xffffff, 1.3, [-2.5, -6.5, 3], [-Math.PI / 2.5, 0, 0], [7, 4])

  const rt = pmrem.fromScene(envScene, 0.035)
  envScene.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose()
      if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose())
      else obj.material.dispose()
    }
  })
  pmrem.dispose()
  return rt.texture
}

function createFloorShadowTexture(): THREE.CanvasTexture {
  const size = 512
  const canvas = document.createElement("canvas")
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext("2d")!

  const cx = size / 2
  const cy = size / 2

  // Deep contact core + soft studio falloff
  const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, size * 0.45)
  grad.addColorStop(0, "rgba(0, 0, 0, 0.96)")
  grad.addColorStop(0.32, "rgba(0, 0, 0, 0.68)")
  grad.addColorStop(0.64, "rgba(0, 0, 0, 0.22)")
  grad.addColorStop(1, "rgba(0, 0, 0, 0)")
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, size, size)

  // Architectural dual hairline pedestal rings (unique, lightweight, zero colored glow)
  ctx.beginPath()
  ctx.arc(cx, cy, size * 0.35, 0, Math.PI * 2)
  ctx.strokeStyle = "rgba(255, 255, 255, 0.12)"
  ctx.lineWidth = 1.5
  ctx.stroke()

  ctx.beginPath()
  ctx.arc(cx, cy, size * 0.24, 0, Math.PI * 2)
  ctx.strokeStyle = "rgba(255, 255, 255, 0.055)"
  ctx.lineWidth = 1
  ctx.stroke()

  // Subtle neutral titanium bounce sheen directly under the bottom bevel
  const sheen = ctx.createRadialGradient(cx, cy, 2, cx, cy, size * 0.2)
  sheen.addColorStop(0, "rgba(220, 230, 244, 0.13)")
  sheen.addColorStop(0.55, "rgba(220, 230, 244, 0.04)")
  sheen.addColorStop(1, "rgba(220, 230, 244, 0)")
  ctx.fillStyle = sheen
  ctx.fillRect(0, 0, size, size)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export function Phone3D({ ar }: { ar: boolean }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const [playing, setPlaying] = useState(true)
  const [ready, setReady] = useState(false)
  const [fallback, setFallback] = useState(false)
  const [hasInteracted, setHasInteracted] = useState(false)

  const togglePlay = () => {
    const v = videoRef.current
    if (!v) return
    if (v.paused) {
      void v.play().catch(() => {})
      setPlaying(true)
    } else {
      v.pause()
      setPlaying(false)
    }
  }

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    let disposed = false
    let rafId = 0
    let inView = true
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      })
    } catch {
      setFallback(true)
      return
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.NeutralToneMapping
    renderer.toneMappingExposure = 1.08
    renderer.setClearColor(0x000000, 0)

    const canvas = renderer.domElement
    canvas.className = "phone-3d-canvas"
    host.appendChild(canvas)

    const scene = new THREE.Scene()
    const envMap = createStudioEnvironment(renderer)
    scene.environment = envMap

    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 40)
    camera.position.set(0, 0.04, 6.2)

    // Balanced studio 3-point lighting for realistic titanium edge highlights
    const ambient = new THREE.AmbientLight(0xffffff, 0.55)
    scene.add(ambient)

    const keyLight = new THREE.DirectionalLight(0xf6f9ff, 1.8)
    keyLight.position.set(3.2, 4.5, 5.2)
    scene.add(keyLight)

    const rimLeft = new THREE.DirectionalLight(0xe4eeff, 1.85)
    rimLeft.position.set(-4.5, 2.2, 2.6)
    scene.add(rimLeft)

    const rimRight = new THREE.DirectionalLight(0xffffff, 1.25)
    rimRight.position.set(4.5, -1.4, -2.2)
    scene.add(rimRight)

    // Grounded soft studio contact shadow + subtle pedestal ring beneath the phone
    const shadowTex = createFloorShadowTexture()
    const shadowGeo = new THREE.PlaneGeometry(2.65, 2.65)
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.95,
    })
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat)
    shadowMesh.rotation.x = -Math.PI / 2
    shadowMesh.position.set(0, -1.58, -0.05)
    scene.add(shadowMesh)

    // Root pivot group for rotation + subtle hover float
    const pivot = new THREE.Group()
    pivot.position.set(0, 0.06, 0)
    scene.add(pivot)

    const baseYaw = ar ? 0.34 : -0.34
    const basePitch = 0.065
    let targetYaw = baseYaw
    let targetPitch = basePitch
    let currentYaw = baseYaw + (ar ? -0.35 : 0.35)
    let currentPitch = basePitch
    let hoverYaw = 0
    let hoverPitch = 0
    let isDragging = false
    let activePointerId: number | null = null
    let lastX = 0
    let lastY = 0
    let lastDragEndAt = 0

    // Off-DOM HTMLVideoElement powering the live OLED VideoTexture
    const video = document.createElement("video")
    video.src = "/app-video.mp4?v=2"
    video.loop = true
    video.muted = true
    video.playsInline = true
    video.preload = "auto"
    video.crossOrigin = "anonymous"
    videoRef.current = video

    const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), 8)
    const videoTex = new THREE.VideoTexture(video)
    videoTex.colorSpace = THREE.SRGBColorSpace
    videoTex.minFilter = THREE.LinearFilter
    videoTex.magFilter = THREE.LinearFilter
    videoTex.generateMipmaps = false
    videoTex.anisotropy = maxAniso

    // Poster fallback texture shown instantly before first video frame decodes
    const texLoader = new THREE.TextureLoader()
    const posterTex = texLoader.load("/screen/demo.webp?v=2")
    posterTex.colorSpace = THREE.SRGBColorSpace
    posterTex.anisotropy = maxAniso

    let screenMaterial: THREE.MeshPhysicalMaterial | null = null
    let loadedModel: THREE.Group | null = null

    const onVideoReady = () => {
      if (disposed || !screenMaterial) return
      screenMaterial.emissiveMap = videoTex
      screenMaterial.needsUpdate = true
    }
    video.addEventListener("loadeddata", onVideoReady)
    video.addEventListener("playing", onVideoReady)

    // Load Draco-compressed Apple iPhone 15 Pro Max GLB locally
    const draco = new DRACOLoader()
    draco.setDecoderPath("/draco/")
    const gltfLoader = new GLTFLoader()
    gltfLoader.setDRACOLoader(draco)

    gltfLoader.load(
      "/models/iphone.glb",
      (gltf) => {
        if (disposed) return
        const model = gltf.scene

        // Inspect screen normal direction + center & normalize phone height
        const box = new THREE.Box3().setFromObject(model)
        const size = box.getSize(new THREE.Vector3())
        const center = box.getCenter(new THREE.Vector3())
        const targetHeight = 2.78
        const normScale = targetHeight / Math.max(size.y, 0.001)

        model.scale.setScalar(normScale)
        model.position.set(
          -center.x * normScale,
          -center.y * normScale,
          -center.z * normScale
        )

        // Screen sits on -Z in this GLB; wrap inside holder rotated PI so screen faces camera (+Z)
        const holder = new THREE.Group()
        holder.add(model)
        holder.rotation.y = Math.PI
        pivot.add(holder)
        loadedModel = holder

        const titaniumTint = new THREE.Color("#4e535e")

        model.traverse((child) => {
          if (!(child instanceof THREE.Mesh)) return
          const mat = child.material as THREE.MeshStandardMaterial

          if (child.name === SCREEN_MESH_NAME) {
            // Match GLTF screen UV orientation: check V direction on geometry
            const uv = child.geometry.attributes.uv
            let flipY = true
            if (uv && child.geometry.attributes.position) {
              const pos = child.geometry.attributes.position
              let topV = 0
              let topY = -Infinity
              let botV = 0
              let botY = Infinity
              for (let i = 0; i < pos.count; i++) {
                const y = pos.getY(i)
                if (y > topY) {
                  topY = y
                  topV = uv.getY(i)
                }
                if (y < botY) {
                  botY = y
                  botV = uv.getY(i)
                }
              }
              // VideoTexture flipY=true puts image top at V=1; flipY=false puts image top at V=0
              flipY = topV > botV
            }
            videoTex.flipY = flipY
            videoTex.needsUpdate = true
            posterTex.flipY = flipY
            posterTex.needsUpdate = true

            const hasVideoFrame = video.readyState >= 2
            screenMaterial = new THREE.MeshPhysicalMaterial({
              color: 0x050607,
              emissive: 0xffffff,
              emissiveMap: hasVideoFrame ? videoTex : posterTex,
              emissiveIntensity: 1.0,
              roughness: 0.14,
              metalness: 0.0,
              clearcoat: 0.65,
              clearcoatRoughness: 0.12,
              envMapIntensity: 0.25,
            })
            child.material = screenMaterial
          } else if (mat && mat.name && !PRESERVED_MATERIALS.has(mat.name)) {
            mat.color.copy(titaniumTint)
            if (typeof mat.metalness === "number") mat.metalness = Math.max(mat.metalness, 0.72)
            if (typeof mat.roughness === "number") mat.roughness = Math.min(Math.max(mat.roughness, 0.22), 0.42)
            mat.needsUpdate = true
          }
        })

        void video.play().catch(() => setPlaying(false))
        setReady(true)
      },
      undefined,
      () => {
        if (!disposed) setFallback(true)
      }
    )

    // Pointer drag (full 360° orbit) + gentle mouse hover parallax
    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === "mouse") return
      isDragging = true
      activePointerId = e.pointerId
      lastX = e.clientX
      lastY = e.clientY
      canvas.setPointerCapture(e.pointerId)
      canvas.style.cursor = "grabbing"
      setHasInteracted(true)
    }

    const onPointerMove = (e: PointerEvent) => {
      if (isDragging && e.pointerId === activePointerId) {
        const dx = e.clientX - lastX
        const dy = e.clientY - lastY
        lastX = e.clientX
        lastY = e.clientY
        targetYaw += dx * 0.0115
        targetPitch = THREE.MathUtils.clamp(targetPitch + dy * 0.0085, -0.58, 0.58)
        return
      }
      if (e.pointerType === "mouse" && !reducedMotion) {
        const rect = canvas.getBoundingClientRect()
        const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2
        const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2
        hoverYaw = nx * 0.14
        hoverPitch = ny * 0.08
      }
    }

    const endDrag = (e: PointerEvent) => {
      if (!isDragging || e.pointerId !== activePointerId) return
      isDragging = false
      activePointerId = null
      lastDragEndAt = performance.now()
      if (canvas.hasPointerCapture(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId)
      }
      canvas.style.cursor = "grab"
    }

    const onPointerLeave = () => {
      hoverYaw = 0
      hoverPitch = 0
    }

    canvas.addEventListener("pointerdown", onPointerDown)
    canvas.addEventListener("pointermove", onPointerMove)
    canvas.addEventListener("pointerup", endDrag)
    canvas.addEventListener("pointercancel", endDrag)
    canvas.addEventListener("pointerleave", onPointerLeave)

    // Responsive sizing
    const resize = () => {
      const w = host.clientWidth || 380
      const h = host.clientHeight || 560
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h, false)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(host)

    // Pause render loop when scrolled offscreen
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true
      },
      { threshold: 0.05 }
    )
    io.observe(host)

    const clock = new THREE.Clock()
    const animate = () => {
      if (disposed) return
      rafId = requestAnimationFrame(animate)
      if (!inView) return

      const t = clock.getElapsedTime()
      const now = performance.now()

      // After user stops dragging for 2.6s, gently glide back to the front hero pose
      if (!isDragging && lastDragEndAt > 0 && now - lastDragEndAt > 2600) {
        // Normalize angle so return path is always shortest
        const delta = Math.atan2(Math.sin(baseYaw - targetYaw), Math.cos(baseYaw - targetYaw))
        targetYaw += delta * 0.035
        targetPitch += (basePitch - targetPitch) * 0.04
      }

      const idleBreathYaw = reducedMotion ? 0 : Math.sin(t * 0.55) * 0.055
      const bobY = reducedMotion ? 0 : Math.sin(t * 1.15) * 0.045

      const desiredYaw = targetYaw + (isDragging ? 0 : hoverYaw + idleBreathYaw)
      const desiredPitch = targetPitch + (isDragging ? 0 : hoverPitch)

      currentYaw += (desiredYaw - currentYaw) * 0.09
      currentPitch += (desiredPitch - currentPitch) * 0.09

      pivot.rotation.y = currentYaw
      pivot.rotation.x = currentPitch
      pivot.position.y = 0.06 + bobY

      // Sync grounded studio shadow with hover height and 3D rotation
      const shadowScale = 1 - bobY * 0.9
      shadowMesh.scale.set(
        shadowScale * (1 + Math.abs(Math.sin(currentYaw)) * 0.14),
        shadowScale,
        1
      )
      shadowMesh.position.x = Math.sin(currentYaw) * -0.14
      shadowMat.opacity = 0.92 - bobY * 1.1

      renderer.render(scene, camera)
    }
    animate()

    return () => {
      disposed = true
      cancelAnimationFrame(rafId)
      ro.disconnect()
      io.disconnect()
      canvas.removeEventListener("pointerdown", onPointerDown)
      canvas.removeEventListener("pointermove", onPointerMove)
      canvas.removeEventListener("pointerup", endDrag)
      canvas.removeEventListener("pointercancel", endDrag)
      canvas.removeEventListener("pointerleave", onPointerLeave)
      video.removeEventListener("loadeddata", onVideoReady)
      video.removeEventListener("playing", onVideoReady)
      video.pause()
      video.removeAttribute("src")
      video.load()
      videoRef.current = null

      if (loadedModel) {
        loadedModel.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry?.dispose()
            if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose())
            else obj.material?.dispose()
          }
        })
      }
      shadowGeo.dispose()
      shadowMat.dispose()
      shadowTex.dispose()
      videoTex.dispose()
      posterTex.dispose()
      envMap.dispose()
      draco.dispose()
      renderer.dispose()
      if (canvas.parentNode === host) host.removeChild(canvas)
    }
  }, [ar])

  if (fallback) {
    return (
      <div className="story-phone story-phone-fallback" data-protected-asset="true">
        <video
          width="540"
          height="1200"
          poster="/screen/demo.webp?v=2"
          src="/app-video.mp4?v=2"
          aria-label={ar ? "جولة في التطبيق" : "Mobile app tour"}
          autoPlay
          loop
          muted
          playsInline
          controlsList="nodownload noplaybackrate"
          disablePictureInPicture
          disableRemotePlayback
          onContextMenu={(e) => e.preventDefault()}
        />
      </div>
    )
  }

  return (
    <div className="story-phone" data-ready={ready ? "true" : "false"}>
      <div
        ref={hostRef}
        className="phone-3d-stage"
        role="img"
        aria-label={ar ? "نموذج ثلاثي الأبعاد لتطبيق iPartyUp على الهاتف" : "Interactive 3D smartphone preview of the iPartyUp mobile app"}
      />
      <div className="phone-3d-controls">
        <button
          type="button"
          className="phone-3d-btn"
          onClick={togglePlay}
          aria-label={playing ? (ar ? "إيقاف المعاينة" : "Pause preview") : (ar ? "تشغيل المعاينة" : "Play preview")}
        >
          {playing ? <Pause size={13} fill="currentColor" /> : <Play size={13} fill="currentColor" />}
          <span>{playing ? (ar ? "إيقاف" : "Pause") : (ar ? "تشغيل" : "Play")}</span>
        </button>
        <span className="phone-3d-hint" data-hidden={hasInteracted ? "true" : "false"}>
          <Rotate3d size={14} aria-hidden="true" />
          {ar ? "اسحب لتدوير الهاتف 360°" : "Drag to rotate 360°"}
        </span>
      </div>
    </div>
  )
}
