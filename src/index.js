
import './styles.css'
import * as THREE from 'three'
import vertex from './shaders/vertex.glsl'
import fragment from './shaders/fragment.glsl'

//Sizes
let width = window.innerWidth
let height = window.innerHeight

// Scene
const scene = new THREE.Scene()
const bufferScene = new THREE.Scene()

// Camera
const camera = new THREE.PerspectiveCamera(70, width / height, .1, 1000)
camera.fov = 2 * Math.atan(height / 2 / 10) * (180 / Math.PI)
camera.position.set(0, 0, 10)
scene.add(camera)

// Renderer
const renderer = new THREE.WebGLRenderer()
document.body.append(renderer.domElement)
renderer.setSize(width, height)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

let options = { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, format: THREE.RGBAFormat, type: THREE.FloatType }

let bufferA = new THREE.WebGLRenderTarget(width, height, options)
let bufferAFeedback = new THREE.WebGLRenderTarget(width, height, options)



const loader = new THREE.TextureLoader()
var texture = null
texture = await loader.loadAsync('https://ai-quest.lusion.co/assets/textures/cutscenes/1A_Story_Intro.webp')

// Material
const uniforms = {
  aspect: { value: width / height },
  isOn: { value: false },
  time: { value: 0 },
  u_Texture: { value: texture },
  mouse: { value: new THREE.Vector2(-1, -1) },
  resolution: { value: new THREE.Vector2() },
  feedback: { value: texture },
}
let bufferAMaterial = new THREE.ShaderMaterial({
  uniforms: uniforms,
  vertexShader: vertex,
  fragmentShader: fragment
})

const shaderMaterial = new THREE.ShaderMaterial({
  uniforms: uniforms,
  vertexShader: vertex,
  fragmentShader: fragment
})

// Mesh
const geometry = new THREE.PlaneGeometry(2, 2)

let bufferMesh = new THREE.Mesh(geometry, bufferAMaterial)
bufferScene.add(bufferMesh)

let imageMesh = new THREE.Mesh(geometry, shaderMaterial)
scene.add(imageMesh)

const fit = () => {
  width = innerWidth
  height = innerHeight

  camera.aspect = width / height
  camera.fov = 2 * Math.atan(height / 2 / 10) * (180 / Math.PI)
  camera.updateProjectionMatrix()

  shaderMaterial.uniforms.aspect.value = width / height

  bufferMesh.scale.set(width/2, height/2)
  imageMesh.scale.set(width/2, height/2)

  renderer.setSize(width, height)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
}

addEventListener('click', () => {
  shaderMaterial.uniforms.isOn.value = !shaderMaterial.uniforms.isOn.value
})

//Handle Resize
fit()
setTimeout(window.dispatchEvent(new Event("resize")), 0)
window.addEventListener('resize', fit)

//Mouse
let mouse = new THREE.Vector2()
document.addEventListener('mousemove', (event) => {
  mouse.x = (event.clientX / window.innerWidth)
  mouse.y = 1 - (event.clientY / window.innerHeight)
})

const clock = new THREE.Clock()
const loop = () => {
  uniforms.time.value = clock.getElapsedTime()
  uniforms.resolution.value = new THREE.Vector2(window.innerWidth, window.innerHeight)
  uniforms.feedback.value = uniforms.time.value < .1 ? texture : bufferAFeedback.texture

  renderer.setRenderTarget(bufferA)
  renderer.render(bufferScene, camera)
  renderer.setRenderTarget(null)
  renderer.clear()

  if (.5 < uniforms.time.value) {
    uniforms.mouse.value.x = THREE.MathUtils.lerp(uniforms.mouse.value.x, mouse.x, .04)
    uniforms.mouse.value.y = THREE.MathUtils.lerp(uniforms.mouse.value.y, mouse.y, .04)
  } else {
    uniforms.mouse.value.x = mouse.x
    uniforms.mouse.value.y = mouse.y
  }

  let swap = bufferA
  bufferA = bufferAFeedback
  bufferAFeedback = swap

  renderer.render(scene, camera)

  window.requestAnimationFrame(loop)

}
loop()


