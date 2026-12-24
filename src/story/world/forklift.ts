import { bake, box, cyl, group } from "./kit"
import { rod, worker } from "./people"
import { M, scene } from "./stage"

export const forks = group(
  box(0.08, 0.5, 0.95, M.ink, 0, 0.27, 0),
  box(1.15, 0.05, 0.13, M.ink, 0.6, 0.03, 0.3),
  box(1.15, 0.05, 0.13, M.ink, 0.6, 0.03, -0.3),
)
forks.position.x = 1.08
export const tyres = [
  [0.62, 0.56, 0.34],
  [0.62, -0.56, 0.34],
  [-0.72, 0.52, 0.28],
  [-0.72, -0.52, 0.28],
].map(([x, z, r]) => {
  const t = bake(group(cyl(r, 0.24, M.ink), cyl(r * 0.5, 0.26, M.white), box(r * 1.5, 0.07, 0.25, M.ink)))
  t.position.set(x, r, z)
  t.userData.r = r
  return t
})
export const driver = group(
  rod(0.2, 0.32, M.vest, -0.22, 1.36, 0),
  cyl(0.207, 0.05, M.white, -0.22, 1.34, 0, "y"),
  rod(0.1, 0.3, M.ink, 0.02, 1.06, 0.13, 1.45),
  rod(0.1, 0.3, M.ink, 0.02, 1.06, -0.13, 1.45),
  rod(0.065, 0.34, M.vest, 0.03, 1.4, 0.22, 1.1),
  rod(0.065, 0.34, M.vest, 0.03, 1.4, -0.22, 1.1),
)
{
  const h = worker("carry").userData.head
  h.position.set(-0.2, 1.84, 0)
  driver.add(h)
}
const frame = group(
  box(1.75, 0.5, 1, M.helmet, -0.1, 0.62, 0),
  box(0.55, 0.75, 1.02, M.ink, -0.92, 0.8, 0),
  box(0.5, 0.2, 0.7, M.ink, -0.3, 0.96, 0),
  box(0.1, 2.05, 0.1, M.ink, 0.95, 1.2, 0.34),
  box(0.1, 2.05, 0.1, M.ink, 0.95, 1.2, -0.34),
  box(0.08, 0.1, 0.78, M.ink, 0.95, 2.2, 0),
  ...[
    [0.62, 0.45],
    [0.62, -0.45],
    [-0.85, 0.45],
    [-0.85, -0.45],
  ].map(([x, z]) => box(0.07, 1.4, 0.07, M.helmet, x, 1.55, z)),
  box(1.6, 0.07, 1, M.helmet, -0.12, 2.25, 0),
  rod(0.03, 0.4, M.ink, 0.42, 1.2, 0, 0.5),
  driver,
)
export const lift = group(bake(frame), forks, ...tyres)
lift.rotation.y = Math.PI / 2
scene.add(lift)
