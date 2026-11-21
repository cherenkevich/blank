import { readFile, writeFile } from 'node:fs/promises'

const original = "        // Don't drag if there's highlighted text"
const patched = `        // The Blank drawer header can start an upward drag without scrolling its body.
        if (direction === 'bottom' && !snapPoints && element.closest('[data-blank-drawer-drag-header]')) {
            return true;
        }
${original}`

// Let Blank cancel a committed swipe before Vaul runs its close side effects.
const swipeClose = '            closeDrawer();\n            onReleaseProp == null ? void 0 : onReleaseProp(event, false);'
const guardedSwipeClose = `            if (!drawerRef.current.dispatchEvent(new CustomEvent('blank-drawer-swipe-dismiss', { cancelable: true }))) {
                resetDrawer();
                onReleaseProp == null ? void 0 : onReleaseProp(event, true);
                return;
            }
${swipeClose}`

// Extend the scrollport as the shell moves up, so content fills the exposed space.
const drawerWidth = '        drawerWidthRef.current = '
const measureOverflow = `        if (direction === 'bottom' && drawerRef.current?.classList.contains('blank-drawer')) {
            const body = drawerRef.current.querySelector('.blank-drawer__body');
            drawerRef.current.style.setProperty('--blank-drawer-overflow', \`\${body ? body.scrollHeight - body.clientHeight : 0}px\`);
        }
${drawerWidth}`
const dragTransition = "            set(drawerRef.current, {\n                transition: 'none'"
const trackPull = `            if (direction === 'bottom' && drawerRef.current.classList.contains('blank-drawer')) {
                const overflow = parseFloat(drawerRef.current.style.getPropertyValue('--blank-drawer-overflow')) || 0;
                const pull = isDraggingInDirection && !snapPoints && drawerRef.current.style.height === ''
                    ? Math.min(dampenValue(draggedDistance), overflow)
                    : 0;
                drawerRef.current.style.setProperty('--blank-drawer-pull', \`\${pull}px\`);
            }
${dragTransition}`
const resetTransition = "            transition: `transform ${TRANSITIONS.DURATION}s cubic-bezier(${TRANSITIONS.EASE.join(',')})`\n"
const resetPull = `            transition: drawerRef.current.classList.contains('blank-drawer')
                ? 'transform var(--blank-drawer-settle), max-block-size var(--blank-drawer-settle), margin-block-end var(--blank-drawer-settle)'
                : \`transform \${TRANSITIONS.DURATION}s cubic-bezier(\${TRANSITIONS.EASE.join(',')})\`
`

const resetStart = "        const currentSwipeAmount = getTranslate(drawerRef.current, direction);"
const clearPull = `${resetStart}
        drawerRef.current.style.removeProperty('--blank-drawer-pull');`

for (const entry of ['index.mjs', 'index.js']) {
  const file = new URL(`../node_modules/vaul/dist/${entry}`, import.meta.url)
  const unpatched = await readFile(file, 'utf8')
  let source = unpatched
  const react = entry === 'index.mjs' ? 'React__default' : 'React'
  const nestedContext = '    const { onNestedDrag, onNestedOpenChange, onNestedRelease } = useDrawerContext();'
  const syncControlledNestedDrawer = `${nestedContext}
    // Controlled changes can bypass Vaul's internal close handler.
    const previousNestedOpen = ${react}.useRef(false);
    useIsomorphicLayoutEffect(()=>{
        if (nestedIsOpen === undefined || previousNestedOpen.current === nestedIsOpen) return;
        previousNestedOpen.current = nestedIsOpen;
        onNestedOpenChange(nestedIsOpen);
    }, [nestedIsOpen, onNestedOpenChange]);`

  for (const [before, after, count] of [
    [original, patched, 1],
    [swipeClose, guardedSwipeClose, 2],
    [drawerWidth, measureOverflow, 1],
    [dragTransition, trackPull, 1],
    [resetTransition, resetPull, 1],
    [resetStart, clearPull, 1],
    [nestedContext, syncControlledNestedDrawer, 1],
    ['            onNestedOpenChange(false);', '            if (nestedIsOpen === undefined) onNestedOpenChange(false);', 1],
    ['            if (o) {\n                onNestedOpenChange(o);', '            if (nestedIsOpen === undefined && o) {\n                onNestedOpenChange(o);', 1],
  ]) {
    if (source.split(after).length - 1 === count) continue

    if (source.split(before).length - 1 !== count) {
      throw new Error(`Could not locate the Drawer patch ${before.trim()} in Vaul's ${entry}. Review the patch after upgrading Vaul.`)
    }
    source = source.replaceAll(before, () => after)
  }

  if (source !== unpatched) await writeFile(file, source)
}
