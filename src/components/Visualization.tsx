import { useEffect, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowDown, ArrowRight, Atom, Bell, Binary, BookOpen, Box, Building2, Calculator, Car, Cat, CircleGauge, Cloud, Coins, Cpu, Database, Dna, Droplets, Eye, Factory, FlaskConical, Gauge, Globe2, GraduationCap, HeartPulse, Home, KeyRound, Landmark, Leaf, Mail, Mailbox, MapPin, Microscope, Monitor, Moon, Pause, PieChart, Plane, Play, RotateCcw, Route, School, Search, Server, Shield, ShoppingCart, Sigma, Smartphone, Sun, TrainFront, UserRound, Waves, Wifi, Zap } from 'lucide-react'
import type { Difficulty, LearningTopic, NarrativeScene } from '../types/learning'
import AnimatedContent from './AnimatedContent'
import SplitText from './SplitText'
import TextType from './TextType'

function splitContentIntoBeats(content: string) {
  const sentences = content.split(/(?<=[.!?])\s+/).map((beat) => beat.trim()).filter(Boolean)
  return sentences.length ? sentences : [content]
}

function inferNarrativeScene(caption: string, index: number, topicTitle = ''): NarrativeScene {
  const text = caption.toLowerCase()
  const context = `${topicTitle} ${caption}`.toLowerCase()
  const character = /\b(teacher|instructor)\b/.test(text)
    ? 'teacher'
    : /\b(student|learner|child|pupil)\b/.test(text)
      ? 'student'
      : /\b(customer|buyer|shopper)\b/.test(text)
        ? 'customer'
        : /\b(worker|developer|engineer|maker)\b/.test(text)
          ? 'worker'
          : /\b(person|people|human|she|he|they|user|friend|family|man|woman)\b/.test(text)
            ? 'person'
            : 'none'

  const setting = /\b(school|classroom)\b/.test(text)
    ? 'school'
    : /\b(office|workplace|work)\b/.test(text)
      ? 'office'
      : /\b(home|house|kitchen)\b/.test(text)
        ? 'home'
        : /\b(street|road|city|shop)\b/.test(text)
          ? 'street'
          : /\b(network|server|computer|digital|system)\b/.test(text)
            ? 'network'
            : 'generic'

  const prop = /\b(package|parcel|box)\b/.test(text)
    ? 'box'
    : /\b(letter|message|email|document)\b/.test(text)
      ? 'letter'
      : /\b(phone|screen|device)\b/.test(text)
        ? 'phone'
      : /\b(map|route|direction)\b/.test(text)
        ? 'map'
        : /\b(data|database|packet|record)\b/.test(text)
          ? 'data'
          : 'none'

  const action = /\b(compare|difference|versus)\b/.test(text)
    ? 'compare'
    : /\b(open|receive|arrive|gets|find)\b/.test(text)
      ? 'receive'
      : /\b(send|route|deliver|move|carry)\b/.test(text)
        ? 'send'
        : /\b(look|sees?|watch|notice)\b/.test(text)
          ? 'look'
          : /\b(thinks?|wonders?|realizes?|understands?)\b/.test(text)
            ? 'think'
            : /\b(stands?|walk|goes?|enters?)\b/.test(text)
              ? 'walk'
              : 'point'

  const objects: string[] = []
  if (/\b(quantum|atom|electron|proton|neutron|wave|particle)\b/.test(context)) objects.push('quantum atom')
  if (/\b(quantum|electron|wave|probability)\b/.test(context) && !objects.includes('wave')) objects.push('probability wave')
  if (/\b(gravity|orbit|planet|solar|sun|moon)\b/.test(context)) objects.push('sun', 'planet', 'orbit')
  if (/\b(aircraft|airplane|plane|jet|engine|turbine)\b/.test(context)) objects.push('aircraft', 'engine fan', 'turbine', 'fuel')
  if (/\b(binary search|sorted|search|array|list)\b/.test(context)) objects.push('sorted list', 'binary search', 'comparison')
  if (/\b(fraction|divide|division|ratio|percentage)\b/.test(context)) objects.push('fraction', 'number line', 'division')
  if (/\b(photosynthesis|plant|leaf|chlorophyll)\b/.test(context)) objects.push('sunlight', 'plant', 'leaf', 'water', 'oxygen')
  if (/\b(cell|biology|dna|gene|chromosome)\b/.test(context)) objects.push('cell', 'dna', 'gene')
  if (/\b(chemistry|molecule|chemical|reaction|atom)\b/.test(context)) objects.push('molecule', 'chemical', 'reaction')
  if (/\b(history|historical|civilization|empire|war)\b/.test(context)) objects.push('timeline', 'historical map', 'artifact')
  if (/\b(economics|finance|market|money|investment|revenue)\b/.test(context)) objects.push('market', 'money', 'chart')
  if (/\b(psychology|memory|behavior|brain|emotion)\b/.test(context)) objects.push('person', 'memory', 'emotion')
  if (/\b(pressure|force|motion|velocity|acceleration)\b/.test(context)) objects.push('force', 'object', 'motion arrow')
  if (/\b(calculus|derivative|integral|equation|function)\b/.test(context)) objects.push('equation', 'graph', 'derivative')
  if (/\b(server|website|internet|network|dns|router)\b/.test(context)) objects.push('server')
  if (/\b(phone|device|screen|browser)\b/.test(context)) objects.push('phone')
  if (/\b(packet|data|database|record)\b/.test(context)) objects.push('data')
  if (/\b(mail|letter|message|email)\b/.test(text)) objects.push('mail')
  if (/\b(map|route|road|navigation)\b/.test(text)) objects.push('map')
  if (/\b(package|parcel|box)\b/.test(text)) objects.push('package')
  if (/\b(school|classroom|student|teacher)\b/.test(text)) objects.push('school')
  if (/\b(shop|store|customer|buy|purchase)\b/.test(text)) objects.push('shopping')
  if (/\b(money|coin|bank|price)\b/.test(text)) objects.push('money')
  if (/\b(health|medical|patient|heart)\b/.test(text)) objects.push('health')
  if (/\b(car|vehicle|drive)\b/.test(text)) objects.push('car')
  if (/\b(plane|flight|airport)\b/.test(text)) objects.push('plane')
  if (/\b(train|rail)\b/.test(text)) objects.push('train')
  if (/\b(factory|machine|industry)\b/.test(text)) objects.push('factory')
  if (/\b(plant|leaf|earth|nature)\b/.test(text)) objects.push('nature')
  if (/\b(sun|star|planet|orbit|space|solar system)\b/.test(context)) objects.push('solar')
  if (/\b(cat|dog|animal)\b/.test(text)) objects.push('cat')
  if (/\b(code|model|algorithm|learning|machine learning|neural)\b/.test(context)) objects.push('computer')
  if (!objects.length) {
    const words = context
      .replace(/[^a-z0-9\s-]/g, ' ')
      .split(/\s+/)
      .filter((word) => word.length > 3)
      .filter((word) => !['beginner', 'intermediate', 'advanced', 'explanation', 'concept', 'topic', 'scene', 'picture', 'simple'].includes(word))
    objects.push(...[...new Set(words)].slice(0, 6).map((word) => word))
  }

  return {
    caption,
    character,
    setting,
    prop,
    action,
    camera: index === 0 ? 'wide' : index === 1 ? 'follow' : 'close',
    visual: caption,
    objects: [...new Set(objects)],
    palette: index % 3 === 0 ? ['#edf5ee', '#397150', '#dcecdf'] : index % 3 === 1 ? ['#f5f3ff', '#675e9c', '#dedaf2'] : ['#fff3e9', '#a66f52', '#eed7c7'],
  }
}

function SettingIcon({ setting }: { setting?: NarrativeScene['setting'] }) {
  if (setting === 'school') return <School size={17} />
  if (setting === 'office') return <Building2 size={17} />
  if (setting === 'home') return <Home size={17} />
  if (setting === 'street') return <Route size={17} />
  if (setting === 'network') return <Server size={17} />
  if (setting === 'studio') return <Eye size={17} />
  return <MapPin size={17} />
}

function PropIcon({ prop }: { prop?: NarrativeScene['prop'] }) {
  if (prop === 'box') return <Box size={17} />
  if (prop === 'letter') return <Mail size={17} />
  if (prop === 'phone') return <Smartphone size={17} />
  if (prop === 'map') return <Route size={17} />
  if (prop === 'data') return <Monitor size={17} />
  if (prop === 'lightbulb') return <Atom size={17} />
  return null
}

function SceneObjectIcon({ name, size = 34 }: { name: string; size?: number }) {
  const text = name.toLowerCase()
  if (/\b(atom|quantum|electron|proton|neutron|particle)\b/.test(text)) return <Atom size={size} />
  if (/\b(wave|probability|frequency)\b/.test(text)) return <Waves size={size} />
  if (/\b(binary|comparison|sorted|search|array|list)\b/.test(text)) return <Binary size={size} />
  if (/\b(fraction|divide|division|ratio|percentage)\b/.test(text)) return <PieChart size={size} />
  if (/\b(equation|derivative|integral|calculus|function|graph)\b/.test(text)) return <Sigma size={size} />
  if (/\b(calculator|number line|number)\b/.test(text)) return <Calculator size={size} />
  if (/\b(molecule|chemical|reaction|chemistry)\b/.test(text)) return <FlaskConical size={size} />
  if (/\b(dna|gene|chromosome|cell|biology)\b/.test(text)) return <Dna size={size} />
  if (/\b(microscope|experiment|laboratory)\b/.test(text)) return <Microscope size={size} />
  if (/\b(engine|turbine|fuel|fan)\b/.test(text)) return <Gauge size={size} />
  if (/\b(aircraft|airplane|plane|jet)\b/.test(text)) return <Plane size={size} />
  if (/\b(force|motion|velocity|acceleration|pressure)\b/.test(text)) return <Zap size={size} />
  if (/\b(timeline|historical|history|civilization|empire|artifact)\b/.test(text)) return <Landmark size={size} />
  if (/\b(chart|market|economics|finance|investment|revenue)\b/.test(text)) return <CircleGauge size={size} />
  if (/\b(psychology|memory|emotion|behavior)\b/.test(text)) return <UserRound size={size} />
  if (/\b(sunlight|oxygen|water|chlorophyll|photosynthesis)\b/.test(text)) return /\b(water)\b/.test(text) ? <Droplets size={size} /> : /\b(oxygen)\b/.test(text) ? <Cloud size={size} /> : <Sun size={size} />
  if (/\b(server|network|router|dns)\b/.test(text)) return <Server size={size} />
  if (/\b(phone|device|screen|browser)\b/.test(text)) return <Smartphone size={size} />
  if (/\b(database|data|packet|record)\b/.test(text)) return <Database size={size} />
  if (/\b(mail|letter|message|email)\b/.test(text)) return <Mailbox size={size} />
  if (/\b(map|route|road|navigation)\b/.test(text)) return <Route size={size} />
  if (/\b(package|parcel|box)\b/.test(text))   return (
    <span
      className="flex items-center justify-center rounded-[14px] border border-current/20 bg-surface text-[8px] font-bold uppercase"
      style={{ width: size + 18, height: size + 18 }}
    >
      {text.replace(/[^a-z0-9]/gi, '').slice(0, 5).toUpperCase()}
    </span>
  )
  if (/\b(school|classroom|student)\b/.test(text)) return <GraduationCap size={size} />
  if (/\b(shop|store|customer|shopping)\b/.test(text)) return <ShoppingCart size={size} />
  if (/\b(money|coin|bank|price)\b/.test(text)) return <Coins size={size} />
  if (/\b(health|medical|patient|heart)\b/.test(text)) return <HeartPulse size={size} />
  if (/\b(car|vehicle|drive)\b/.test(text)) return <Car size={size} />
  if (/\b(plane|flight|airport)\b/.test(text)) return <Plane size={size} />
  if (/\b(train|rail)\b/.test(text)) return <TrainFront size={size} />
  if (/\b(factory|machine|industry)\b/.test(text)) return <Factory size={size} />
  if (/\b(plant|leaf|nature|earth)\b/.test(text)) return <Leaf size={size} />
  if (/\b(sun|star)\b/.test(text)) return <Sun size={size} />
  if (/\b(moon|night)\b/.test(text)) return <Moon size={size} />
  if (/\b(planet|orbit|space|solar)\b/.test(text)) return <Globe2 size={size} />
  if (/\b(cat|dog|animal)\b/.test(text)) return <Cat size={size} />
  if (/\b(code|model|algorithm|computer|learning)\b/.test(text)) return <Cpu size={size} />
  if (/\b(cloud)\b/.test(text)) return <Cloud size={size} />
  if (/\b(wifi|internet)\b/.test(text)) return <Wifi size={size} />
  if (/\b(security|shield|password|key)\b/.test(text)) return /\b(key)\b/.test(text) ? <KeyRound size={size} /> : <Shield size={size} />
  if (/\b(search|find)\b/.test(text)) return <Search size={size} />
  if (/\b(government|landmark|bank)\b/.test(text)) return <Landmark size={size} />
  if (/\b(bell|alert|notification)\b/.test(text)) return <Bell size={size} />
  if (/\b(brain|insight|think)\b/.test(text)) return <Atom size={size} />
  if (/\b(book|reading|text)\b/.test(text)) return <BookOpen size={size} />
  if (/\b(rule|system|process|flow)\b/.test(text)) return <CircleGauge size={size} />
  return (
    <span
      className="flex items-center justify-center rounded-full border border-current/20 bg-surface px-2 text-center text-[8px] font-bold uppercase"
      style={{ width: size + 18, height: size + 18 }}
    >
      {text.replace(/[^a-z0-9]/gi, '').slice(0, 4).toUpperCase()}
    </span>
  )
}

export function TextFlowMotion({
  content,
  title,
  accent = 'lavender',
  scenes,
  mode = 'explanation',
  topicTitle = '',
  level = 'Beginner',
}: {
  content: string
  title: string
  accent?: 'lavender' | 'peach'
  scenes?: NarrativeScene[]
  mode?: 'explanation' | 'story'
  topicTitle?: string
  level?: Difficulty
}) {
  // Supplied scenes are a complete plan, so play exactly those. Only split the text when there are none.
  const plannedScenes = scenes?.filter((scene) => scene.caption) ?? []
  const baseScenes: NarrativeScene[] = plannedScenes.length
    ? plannedScenes.map((scene, index) => ({ ...inferNarrativeScene(scene.caption, index, topicTitle), ...scene }))
    : splitContentIntoBeats(content).map((beat, index) => inferNarrativeScene(beat, index, topicTitle))
  const resolvedScenes = baseScenes.map((scene, index) => ({
    ...scene,
    camera: level === 'Advanced' ? 'close' : level === 'Intermediate' ? 'follow' : index === 0 ? 'wide' : 'pan',
  }))
  const [requestedBeat, setActiveBeat] = useState(0)
  const [playing, setPlaying] = useState(true)
  const lastBeat = resolvedScenes.length - 1
  // The scene list can shrink while mounted, for example when switching to the short explanation.
  const activeBeat = Math.min(requestedBeat, lastBeat)
  const minimumDuration = level === 'Advanced' ? 2200 : level === 'Intermediate' ? 2700 : 3400
  // Leave enough time for longer captions to type out and be read.
  const sceneDuration = Math.max(minimumDuration, 800 + resolvedScenes[activeBeat].caption.length * 40)

  useEffect(() => {
    if (!playing) return
    const timer = window.setTimeout(() => {
      if (activeBeat >= lastBeat) setPlaying(false)
      else setActiveBeat(activeBeat + 1)
    }, sceneDuration)
    return () => window.clearTimeout(timer)
  }, [playing, activeBeat, lastBeat, sceneDuration])

  const accentClasses = accent === 'peach'
    ? 'border-[#e7c1a9] bg-[#fff7f1] text-[#9b6545] dark:bg-[#33251f] dark:text-[#e6b693]'
    : 'border-[#cbc7e5] bg-[#f5f3ff] text-[#675e9c] dark:bg-[#29283b] dark:text-[#beb7df]'

  return (
    <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-paper/60">
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <div>
          <SplitText
            key={title}
            text={title}
            tag="p"
            className="text-[10px] font-bold text-forest"
            splitType="words"
            effect="fade"
            trigger="load"
            delay={20}
            duration={0.55}
          />
          <p className="mt-0.5 text-[9px] text-muted">Narrated scene</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => { setActiveBeat(0); setPlaying(true) }}
            className="icon-button !h-8 !w-8"
            aria-label={`Restart ${title}`}
          >
            <RotateCcw size={13} />
          </button>
          <button
            type="button"
            onClick={() => {
              if (!playing && activeBeat >= lastBeat) setActiveBeat(0)
              setPlaying((current) => !current)
            }}
            className="icon-button !h-8 !w-8"
            aria-label={playing ? `Pause ${title}` : `Play ${title}`}
          >
            {playing ? <Pause size={13} /> : <Play size={13} />}
          </button>
        </div>
      </div>

      <div className="px-4 py-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeBeat}
            initial={{ opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.015 }}
            transition={{ duration: 0.45 }}
            className={`overflow-hidden rounded-xl border ${accentClasses}`}
          >
            {(() => {
              const scene = resolvedScenes[activeBeat]
              const hasCharacter = scene.character && scene.character !== 'none'
              const hasProp = scene.prop && scene.prop !== 'none'
              const sceneObjects = scene.objects?.length ? scene.objects : [scene.visual ?? 'idea']
              const primaryPalette = scene.palette?.length ? scene.palette : ['#edf5ee', '#397150', '#dcecdf']
              const frameObjectCount = sceneObjects.length
              const densitySize = frameObjectCount > 8 ? 24 : frameObjectCount > 5 ? 28 : frameObjectCount > 3 ? 32 : 34
              const frameIconSize = level === 'Advanced' ? densitySize + 4 : level === 'Beginner' ? densitySize - 4 : densitySize
              const cameraClass = scene.camera === 'close'
                ? 'scale-[1.08]'
                : scene.camera === 'wide'
                  ? 'scale-[0.94]'
                  : 'scale-100'

              return (
                <AnimatedContent
                  key={`scene-${activeBeat}`}
                  trigger="mount"
                  direction="vertical"
                  distance={26}
                  duration={0.75}
                  initialOpacity={0.15}
                  blur={5}
                  wipe={mode === 'story' ? 'right' : 'up'}
                  delay={0.03}
                >
                  <>
                  <div
                    className="relative h-[210px] overflow-hidden border-b border-current/10 dark:bg-black/10"
                    style={{
                      background: `radial-gradient(circle at 20% 20%, ${primaryPalette[2]} 0 8%, transparent 32%), linear-gradient(145deg, ${primaryPalette[0]}, ${primaryPalette[2]})`,
                    }}
                  >
                    <motion.div
                      animate={{
                        x: scene.action === 'send' ? [0, 18, 0] : scene.action === 'walk' ? [-8, 18, -8] : 0,
                        y: scene.action === 'think' ? [0, -5, 0] : scene.action === 'receive' ? [4, -2, 4] : 0,
                      }}
                      transition={{ duration: 2.4, repeat: playing ? Infinity : 0, ease: 'easeInOut' }}
                      className={`absolute inset-x-0 bottom-0 flex h-full items-end justify-center gap-5 px-5 pb-5 transition-transform duration-700 ${cameraClass}`}
                    >
                      {mode === 'explanation' ? (
                        <div className="mb-5 flex w-full flex-wrap items-end justify-center gap-2.5 px-2 sm:gap-4">
                          {sceneObjects.map((objectName, objectIndex) => (
                            <div key={`${objectName}-${objectIndex}`} className="flex items-center gap-2 sm:gap-3">
                              {objectIndex > 0 && (
                                <motion.span
                                  animate={{ x: [0, 7, 0], opacity: [0.35, 1, 0.35] }}
                                  transition={{ duration: 1.8, repeat: playing ? Infinity : 0 }}
                                  className="hidden text-sm font-bold text-forest sm:inline"
                                >
                                  →
                                </motion.span>
                              )}
                              <motion.div
                                animate={{
                                  y: [0, objectIndex % 2 ? -5 : 5, 0],
                                  scale: activeBeat % 2 === objectIndex % 2 ? [1, 1.06, 1] : 1,
                                }}
                                transition={{ duration: 2.1, repeat: playing ? Infinity : 0 }}
                                className="relative flex flex-col items-center"
                              >
                                <span className="mb-1.5 max-w-[84px] truncate rounded-full border border-current/10 bg-surface/90 px-2 py-1 text-[7px] font-bold text-ink shadow-sm">
                                  {objectName}
                                </span>
                                <div
                                  className="flex items-center justify-center rounded-[18px] border border-current/15 bg-surface shadow-sm"
                                  style={{ width: frameIconSize + 22, height: frameIconSize + 22, color: primaryPalette[1] }}
                                >
                                  <SceneObjectIcon name={objectName} size={frameIconSize} />
                                </div>
                              </motion.div>
                            </div>
                          ))}
                        </div>
                      ) : hasCharacter ? (
                        <div className="mb-5 flex max-w-full flex-wrap items-end justify-center gap-2 px-2 sm:gap-4">
                          <motion.div
                            animate={{ y: scene.action === 'open' ? [0, -4, 0] : scene.action === 'walk' ? [0, -3, 0] : 0 }}
                            transition={{ duration: 1.6, repeat: playing ? Infinity : 0 }}
                            className="relative flex flex-col items-center"
                          >
                            <div className="absolute -top-7 rounded-full border border-current/10 bg-white/75 px-2 py-1 text-[8px] font-bold shadow-sm dark:bg-surface">
                              {scene.character}
                            </div>
                            <div
                              className="flex h-14 w-14 items-center justify-center rounded-[20px] border border-current/15 bg-surface shadow-sm"
                              style={{ color: primaryPalette[1] }}
                            >
                              <UserRound size={30} strokeWidth={1.7} />
                            </div>
                          </motion.div>
                          {sceneObjects.map((objectName, objectIndex) => (
                            <motion.div
                              key={`${objectName}-${objectIndex}`}
                              animate={{
                                y: scene.action === 'send' ? [0, -5, 0] : [0, objectIndex % 2 ? -4 : 4, 0],
                                rotate: scene.action === 'compare' ? (objectIndex % 2 ? [0, 4, 0] : [0, -4, 0]) : 0,
                              }}
                              transition={{ duration: 2.1 + objectIndex * 0.15, repeat: playing ? Infinity : 0 }}
                              className="relative flex flex-col items-center"
                            >
                              <span className="mb-1.5 max-w-[74px] truncate rounded-full border border-current/10 bg-surface/90 px-2 py-1 text-[7px] font-bold text-ink shadow-sm">
                                {objectName}
                              </span>
                              <div
                                className="flex items-center justify-center rounded-[18px] border border-current/15 bg-surface shadow-sm"
                                style={{ width: frameIconSize + 18, height: frameIconSize + 18, color: primaryPalette[1] }}
                              >
                                <SceneObjectIcon name={objectName} size={frameIconSize} />
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      ) : (
                        <div className="mb-5 flex items-end justify-center gap-3">
                          {sceneObjects.map((objectName, objectIndex) => (
                            <motion.div
                              key={`${objectName}-${objectIndex}`}
                              animate={{
                                y: scene.action === 'send' ? [0, -5, 0] : scene.action === 'receive' ? [5, 0, 5] : [0, objectIndex % 2 ? -4 : 4, 0],
                                rotate: scene.action === 'compare' ? (objectIndex % 2 ? [0, 4, 0] : [0, -4, 0]) : 0,
                              }}
                              transition={{ duration: 2.2 + objectIndex * 0.2, repeat: playing ? Infinity : 0, ease: 'easeInOut' }}
                              className="relative flex flex-col items-center"
                            >
                              {sceneObjects.length > 1 && (
                                <span className="mb-2 max-w-[68px] truncate rounded-full border border-current/10 bg-surface/90 px-2 py-1 text-[7px] font-bold text-ink shadow-sm">
                                  {objectName}
                                </span>
                              )}
                              <div
                                className="flex h-16 w-16 items-center justify-center rounded-[22px] border border-current/15 bg-surface shadow-sm"
                                style={{ color: primaryPalette[1] }}
                              >
                                <SceneObjectIcon name={objectName} />
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      )}

                      {hasProp && (
                        <motion.div
                          animate={{
                            x: scene.action === 'send' ? [0, 34, 34] : scene.action === 'receive' ? [-20, 0, 0] : 0,
                            y: scene.action === 'open' ? [0, -6, 0] : 0,
                          }}
                          transition={{ duration: 2.2, repeat: playing ? Infinity : 0, ease: 'easeInOut' }}
                          className="mb-8 flex h-11 w-11 items-center justify-center rounded-2xl border border-current/15 bg-surface shadow-sm"
                        >
                          <PropIcon prop={scene.prop} />
                        </motion.div>
                      )}
                    </motion.div>

                    {mode === 'story' ? (
                      <>
                        <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full border border-current/10 bg-surface/90 px-2.5 py-1.5 text-[8px] font-bold shadow-sm">
                          <SettingIcon setting={scene.setting} />
                          {scene.setting}
                        </div>
                        <div className="absolute right-3 top-3 rounded-full border border-current/10 bg-surface/90 px-2.5 py-1.5 text-[8px] font-bold shadow-sm">
                          {scene.camera} shot
                        </div>
                      </>
                    ) : (
                      <div className="absolute left-3 top-3 rounded-full border border-current/10 bg-surface/90 px-2.5 py-1.5 text-[8px] font-bold shadow-sm">
                        Concept stage
                      </div>
                    )}
                  </div>
                  <div className="px-4 py-4">
                    <TextType
                      key={`caption-${activeBeat}`}
                      text={scene.caption}
                      as="p"
                      className="text-[12px] font-medium leading-[1.75]"
                      typingSpeed={12}
                      initialDelay={180}
                      pauseDuration={1400}
                      deletingSpeed={20}
                      loop={false}
                      showCursor
                      cursorStyle="bar"
                      cursorCharacter="|"
                      cursorColor="currentColor"
                      typeEffect="rise"
                      startOnVisible
                    />
                  </div>
                  </>
                </AnimatedContent>
              )
            })()}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

function TokenizationConceptAnimation() {
  const [playing, setPlaying] = useState(true)
  const [phase, setPhase] = useState(0)

  useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(() => setPhase((current) => (current + 1) % 3), 2200)
    return () => window.clearInterval(timer)
  }, [playing])

  const pieces = ['The', 'curious', 'cat', 'is', 'learn', '##ing']
  const ids = ['419', '8492', '2421', '318', '4065', '2119']

  return (
    <div className="mt-5 overflow-hidden rounded-2xl border border-[#dedfef] bg-[#f8f7fc] dark:border-line dark:bg-[#1c1d27]">
      <div className="flex items-center justify-between border-b border-[#e5e5f1] px-4 py-3 dark:border-line">
        <div>
          <p className="text-[10px] font-bold text-[#7168a7]">Example: preparing one sentence</p>
          <p className="mt-0.5 text-[9px] text-muted">{phase === 0 ? 'Start with the sentence' : phase === 1 ? 'Split it into useful pieces' : 'Give each piece a model ID'}</p>
        </div>
        <button type="button" onClick={() => setPlaying((current) => !current)} className="icon-button !h-8 !w-8" aria-label={playing ? 'Pause tokenization animation' : 'Play tokenization animation'}>
          {playing ? <Pause size={13} /> : <Play size={13} />}
        </button>
      </div>

      <div className="relative min-h-[150px] px-4 py-5">
        <motion.div
          animate={{ y: phase === 0 ? 0 : -2, scale: phase === 0 ? 1 : 0.96 }}
          className="mx-auto w-fit rounded-xl border border-[#dfdbee] bg-surface px-4 py-3 text-center shadow-sm"
        >
          <p className="text-[9px] font-bold uppercase tracking-[.12em] text-muted">Original text</p>
          <p className="mt-1.5 text-[13px] font-bold">“The curious cat is learning.”</p>
        </motion.div>

        <motion.div
          animate={{ opacity: phase === 0 ? 0 : 1, y: phase === 0 ? 8 : 0 }}
          transition={{ duration: 0.35 }}
          className="mt-5 flex flex-wrap justify-center gap-1.5"
        >
          {pieces.map((piece, index) => (
            <motion.div
              key={piece}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{
                opacity: phase >= 1 ? 1 : 0,
                scale: phase >= 1 ? 1 : 0.8,
                y: phase === 2 ? -2 : 0,
              }}
              transition={{ delay: index * 0.055, duration: 0.28 }}
              className="flex flex-col items-center"
            >
              <span className={`rounded-lg border px-2 py-1.5 text-[10px] font-bold ${phase === 2 ? 'border-[#bcb5dc] bg-[#ece9f8] text-[#645a99]' : 'border-[#dce5dc] bg-[#eef5ef] text-[#497258]'}`}>
                {piece}
              </span>
              <AnimatePresence>
                {phase === 2 && (
                  <motion.span
                    initial={{ opacity: 0, y: -3 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="mt-1 text-[8px] font-semibold text-muted"
                  >
                    #{ids[index]}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </motion.div>
      </div>

      <div className="border-t border-[#e5e5f1] px-4 py-3 dark:border-line">
        <AnimatePresence mode="wait">
          <motion.p
            key={phase}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="text-[10px] leading-relaxed text-muted"
          >
            {phase === 0
              ? 'The model starts with text, the same way we do.'
              : phase === 1
                ? 'Common words stay together. A less familiar ending may become a smaller subword piece.'
                : 'The tokenizer converts each piece into a number the model can use for the next prediction.'}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  )
}

function HttpConceptAnimation() {
  const [activeStep, setActiveStep] = useState(0)
  const [playing, setPlaying] = useState(true)
  const steps = [
    'Your browser asks for the exact website page.',
    'The request crosses networks and finds the right server.',
    'The server returns the page pieces for your browser to assemble.',
  ]

  useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(() => setActiveStep((current) => (current + 1) % steps.length), 2200)
    return () => window.clearInterval(timer)
  }, [playing, steps.length])

  return (
    <ConceptAnimationFrame
      title="Follow a message across the internet"
      step={activeStep}
      stepCount={steps.length}
      playing={playing}
      onToggle={() => setPlaying((current) => !current)}
      description={steps[activeStep]}
    >
      <div className="grid grid-cols-[1fr_1.15fr_1fr] items-center gap-2 px-2 py-5">
        {['Browser', 'Network', 'Server'].map((label, index) => (
          <motion.div
            key={label}
            animate={{ y: activeStep === index ? [0, -5, 0] : 0, scale: activeStep === index ? [1, 1.06, 1] : 1 }}
            transition={{ duration: 1, repeat: playing && activeStep === index ? Infinity : 0 }}
            className="z-10 flex flex-col items-center gap-2"
          >
            <div className={`flex h-12 w-12 items-center justify-center rounded-2xl border text-[9px] font-bold ${
              activeStep === index ? 'border-[#83ad90] bg-[#e3f0e5] text-[#397150]' : 'border-line bg-surface text-muted'
            }`}>
              {index === 0 ? <Smartphone size={21} /> : index === 1 ? 'DNS' : <Server size={21} />}
            </div>
            <span className="text-[9px] font-bold text-muted">{label}</span>
          </motion.div>
        ))}
        <motion.div
          className="absolute left-[16%] right-[16%] top-[68px] h-0.5 border-t-2 border-dashed border-[#bfcdbf]"
          animate={{ opacity: [0.35, 1, 0.35] }}
          transition={{ duration: 1.8, repeat: playing ? Infinity : 0 }}
        />
        <motion.div
          className="absolute top-[59px] h-3 w-3 rounded-full bg-[#4f8f62]"
          animate={{ left: activeStep === 0 ? ['16%', '50%'] : activeStep === 1 ? ['50%', '84%'] : ['84%', '16%'] }}
          transition={{ duration: 1.8, repeat: playing ? Infinity : 0 }}
        />
      </div>
    </ConceptAnimationFrame>
  )
}

function TcpIpConceptAnimation() {
  const [activeStep, setActiveStep] = useState(0)
  const [playing, setPlaying] = useState(true)
  const steps = [
    'The browser creates an HTTP request at the application layer.',
    'TCP adds ports and turns the request into numbered segments.',
    'IP wraps those segments in packets with source and destination addresses.',
    'The network access layer creates frames and sends them across the local link.',
    'The server removes each wrapper in reverse, then reads the HTTP request.',
  ]
  const layers = [
    { label: 'Application', detail: 'HTTP', color: '#725f9d' },
    { label: 'Transport', detail: 'TCP', color: '#4f8060' },
    { label: 'Internet', detail: 'IP', color: '#a66f52' },
    { label: 'Network access', detail: 'Frame', color: '#5b7d9d' },
  ]

  useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(() => setActiveStep((current) => (current + 1) % steps.length), 2200)
    return () => window.clearInterval(timer)
  }, [playing, steps.length])

  return (
    <ConceptAnimationFrame
      title="Watch an HTTP request reach a server"
      step={activeStep}
      stepCount={steps.length}
      playing={playing}
      onToggle={() => setPlaying((current) => !current)}
      description={steps[activeStep]}
    >
      <div className="grid min-h-[178px] grid-cols-[68px_1fr_68px] items-center gap-3 px-3 py-4 sm:grid-cols-[82px_1fr_82px]">
        <div className="z-10 flex flex-col items-center gap-2">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#cfe0d1] bg-surface text-[#4c7e59]"><Smartphone size={22} /></span>
          <span className="text-[9px] font-bold text-muted">Your device</span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {layers.map((layer, index) => (
            <motion.div
              key={layer.label}
              animate={{
                scale: activeStep === index ? [1, 1.035, 1] : 1,
                borderColor: activeStep === index ? layer.color : '#e2e6df',
              }}
              transition={{ duration: 1, repeat: playing && activeStep === index ? Infinity : 0 }}
              className="relative z-10 min-h-[42px] rounded-xl border bg-surface px-2 py-2 shadow-sm"
            >
              <p className="text-[8px] font-bold text-muted">{layer.label}</p>
              <p className="mt-0.5 text-[10px] font-extrabold" style={{ color: layer.color }}>{layer.detail}</p>
            </motion.div>
          ))}
        </div>

        <div className="z-10 flex flex-col items-center gap-2">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#d9d3e7] bg-surface text-[#75689e]"><Server size={22} /></span>
          <span className="text-[9px] font-bold text-muted">Web server</span>
        </div>

        <motion.div
          className="absolute left-[15%] top-[86px] h-3 w-5 rounded-md border text-center text-[7px] font-bold"
          animate={{
            left: activeStep === 4 ? ['82%', '15%'] : ['15%', '82%'],
            opacity: [0, 1, 1, 0],
            backgroundColor: activeStep === 4 ? '#fff1eb' : '#edf5ee',
            borderColor: activeStep === 4 ? '#c18a72' : '#91b89a',
          }}
          transition={{ duration: 1.8, repeat: playing ? Infinity : 0, ease: 'easeInOut' }}
        >
          {activeStep === 0 ? 'GET' : activeStep === 1 ? 'SEG' : activeStep === 2 ? 'IP' : '411'}
        </motion.div>
      </div>
    </ConceptAnimationFrame>
  )
}

function SpfxConceptAnimation() {
  const [activeStep, setActiveStep] = useState(0)
  const [playing, setPlaying] = useState(true)
  const steps = [
    'SharePoint provides the page, data, permissions, and user context.',
    'The SPFx web part loads its React UI inside the SharePoint page.',
    'The component calls supported SharePoint APIs or Microsoft 365 services.',
    'SharePoint displays the result in context for the current user.',
  ]
  const nodes = [
    { label: 'SharePoint host', detail: 'Page + context' },
    { label: 'SPFx web part', detail: 'React + TypeScript' },
    { label: 'Microsoft 365', detail: 'Data + services' },
  ]

  useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(() => setActiveStep((current) => (current + 1) % steps.length), 2200)
    return () => window.clearInterval(timer)
  }, [playing, steps.length])

  return (
    <ConceptAnimationFrame
      title="See how an SPFx web part fits into SharePoint"
      step={activeStep}
      stepCount={steps.length}
      playing={playing}
      onToggle={() => setPlaying((current) => !current)}
      description={steps[activeStep]}
    >
      <div className="grid min-h-[126px] grid-cols-3 items-center gap-3 px-3 py-5">
        {nodes.map((node, index) => (
          <motion.div
            key={node.label}
            animate={{
              y: (activeStep === index || activeStep === index + 1) ? [0, -5, 0] : 0,
              scale: (activeStep === index || activeStep === index + 1) ? [1, 1.06, 1] : 1,
            }}
            transition={{ duration: 1, repeat: playing ? Infinity : 0 }}
            className="z-10 flex flex-col items-center gap-2 text-center"
          >
            <div className={`flex h-12 w-12 items-center justify-center rounded-2xl border text-[9px] font-bold ${
              (activeStep === index || activeStep === index + 1)
                ? 'border-[#aaa1cb] bg-[#eeebf8] text-[#675c9e]'
                : 'border-line bg-surface text-muted'
            }`}>
              {index === 0 ? 'SP' : index === 1 ? 'Fx' : '365'}
            </div>
            <div>
              <p className="text-[8px] font-bold text-muted">{node.label}</p>
              <p className="mt-0.5 text-[7px] text-muted">{node.detail}</p>
            </div>
          </motion.div>
        ))}
        <motion.div
          className="absolute left-[16%] right-[16%] top-[68px] h-0.5 border-t-2 border-dashed border-[#c9c3dc]"
          animate={{ opacity: [0.35, 1, 0.35] }}
          transition={{ duration: 1.8, repeat: playing ? Infinity : 0 }}
        />
        <motion.div
          className="absolute top-[59px] h-3 w-3 rounded-full bg-[#7669a8]"
          animate={{
            left: activeStep < 2 ? ['16%', '50%', '84%'] : ['84%', '50%', '16%'],
          }}
          transition={{ duration: 2.2, repeat: playing ? Infinity : 0 }}
        />
      </div>
    </ConceptAnimationFrame>
  )
}

function NeuralConceptAnimation() {
  const [activeStep, setActiveStep] = useState(0)
  const [playing, setPlaying] = useState(true)
  const steps = [
    'The model studies many labeled examples.',
    'It compares a guess with the correct answer.',
    'Training adjusts it until future guesses improve.',
  ]

  useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(() => setActiveStep((current) => (current + 1) % steps.length), 2200)
    return () => window.clearInterval(timer)
  }, [playing, steps.length])

  return (
    <ConceptAnimationFrame
      title="Watch a model learn from examples"
      step={activeStep}
      stepCount={steps.length}
      playing={playing}
      onToggle={() => setPlaying((current) => !current)}
      description={steps[activeStep]}
    >
      <div className="grid grid-cols-3 items-center gap-3 px-3 py-5">
        {[
          { label: 'Examples', content: '● ● ●' },
          { label: 'Model', content: '∑' },
          { label: 'Better guess', content: '✓' },
        ].map((item, index) => (
          <motion.div
            key={item.label}
            animate={{ y: activeStep === index ? [0, -5, 0] : 0, scale: activeStep === index ? [1, 1.08, 1] : 1 }}
            transition={{ duration: 1, repeat: playing && activeStep === index ? Infinity : 0 }}
            className="z-10 flex flex-col items-center gap-2"
          >
            <div className={`flex h-12 w-12 items-center justify-center rounded-2xl border text-[10px] font-extrabold ${
              activeStep === index ? 'border-[#9d94c5] bg-[#eeebf8] text-[#675c9e]' : 'border-line bg-surface text-muted'
            }`}>
              {item.content}
            </div>
            <span className="text-[9px] font-bold text-muted">{item.label}</span>
          </motion.div>
        ))}
        <motion.div
          className="absolute left-[16%] right-[16%] top-[68px] h-0.5 border-t-2 border-dashed border-[#c9c3dc]"
          animate={{ opacity: [0.35, 1, 0.35] }}
          transition={{ duration: 1.8, repeat: playing ? Infinity : 0 }}
        />
        <motion.div
          className="absolute top-[59px] h-3 w-3 rounded-full bg-[#7669a8]"
          animate={{ left: activeStep === 0 ? ['16%', '50%'] : activeStep === 1 ? ['50%', '84%'] : ['84%', '16%'] }}
          transition={{ duration: 1.8, repeat: playing ? Infinity : 0 }}
        />
      </div>
    </ConceptAnimationFrame>
  )
}

function BinaryConceptAnimation() {
  const [activeStep, setActiveStep] = useState(0)
  const [playing, setPlaying] = useState(true)
  const steps = [
    'Start with the full sorted list.',
    'Check the middle item and compare it with the target.',
    'Discard the half that cannot contain the target.',
  ]

  useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(() => setActiveStep((current) => (current + 1) % steps.length), 2200)
    return () => window.clearInterval(timer)
  }, [playing, steps.length])

  const values = [4, 9, 13, 18, 24, 31, 37, 42]
  return (
    <ConceptAnimationFrame
      title="Find the target by cutting the list"
      step={activeStep}
      stepCount={steps.length}
      playing={playing}
      onToggle={() => setPlaying((current) => !current)}
      description={steps[activeStep]}
    >
      <div className="flex min-h-[126px] items-center justify-center gap-1.5 px-2 py-5 sm:gap-2">
        {values.map((value, index) => (
          <motion.div
            key={value}
            animate={{
              opacity: activeStep >= 2 && index < 3 ? 0.25 : 1,
              scale: activeStep >= 1 && index === 4 ? [1, 1.1, 1] : 1,
            }}
            transition={{ duration: 0.8, repeat: playing && activeStep >= 1 && index === 4 ? Infinity : 0 }}
            className={`flex h-10 w-8 items-center justify-center rounded-lg border text-[9px] font-bold sm:w-10 ${
              activeStep >= 1 && index === 4 ? 'border-[#91b89a] bg-[#e3f0e5] text-[#397150]' : 'border-line bg-surface text-muted'
            }`}
          >
            {value}
          </motion.div>
        ))}
      </div>
    </ConceptAnimationFrame>
  )
}

function SolarConceptAnimation() {
  const [activeStep, setActiveStep] = useState(0)
  const [playing, setPlaying] = useState(true)
  const steps = [
    'A planet moves forward along its path.',
    'The Sun’s gravity continuously pulls it inward.',
    'Forward motion and gravity together create an orbit.',
  ]

  useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(() => setActiveStep((current) => (current + 1) % steps.length), 2200)
    return () => window.clearInterval(timer)
  }, [playing, steps.length])

  return (
    <ConceptAnimationFrame
      title="See how gravity creates an orbit"
      step={activeStep}
      stepCount={steps.length}
      playing={playing}
      onToggle={() => setPlaying((current) => !current)}
      description={steps[activeStep]}
    >
      <div className="relative flex min-h-[126px] items-center justify-center px-4 py-5">
        <motion.div
          className="absolute h-20 w-20 rounded-full border border-dashed border-[#dfbd67]"
          animate={{ rotate: playing ? 360 : 0 }}
          transition={{ duration: 8, repeat: playing ? Infinity : 0, ease: 'linear' }}
        >
          <motion.div
            className="absolute left-1/2 top-[-5px] h-3 w-3 -translate-x-1/2 rounded-full bg-[#5790be]"
            animate={{ scale: activeStep === 0 ? [1, 1.2, 1] : 1 }}
            transition={{ duration: 1, repeat: playing && activeStep === 0 ? Infinity : 0 }}
          />
        </motion.div>
        <motion.div
          className="z-10 h-9 w-9 rounded-full bg-[#f2c45d] shadow-[0_0_24px_5px_rgba(242,196,93,.24)]"
          animate={{ scale: activeStep === 1 ? [1, 1.12, 1] : 1 }}
          transition={{ duration: 1, repeat: playing && activeStep === 1 ? Infinity : 0 }}
        />
      </div>
    </ConceptAnimationFrame>
  )
}

function ConceptAnimationFrame({
  title,
  step,
  stepCount,
  playing,
  onToggle,
  description,
  children,
}: {
  title: string
  step: number
  stepCount: number
  playing: boolean
  onToggle: () => void
  description: string
  children: ReactNode
}) {
  return (
    <div className="mt-5 overflow-hidden rounded-2xl border border-line bg-[#f7f9f5] dark:bg-[#18221b]">
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <div>
          <p className="text-[10px] font-bold text-forest">{title}</p>
          <p className="mt-0.5 text-[9px] text-muted">Step {step + 1} of {stepCount}</p>
        </div>
        <button type="button" onClick={onToggle} className="icon-button !h-8 !w-8" aria-label={playing ? 'Pause concept animation' : 'Play concept animation'}>
          {playing ? <Pause size={13} /> : <Play size={13} />}
        </button>
      </div>
      <div className="relative min-h-[126px]">{children}</div>
      <AnimatePresence mode="wait">
        <motion.p
          key={step}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -5 }}
          className="min-h-[62px] border-t border-line px-4 py-3 text-[11px] leading-[1.65] text-muted"
        >
          {description}
        </motion.p>
      </AnimatePresence>
    </div>
  )
}

function PcfConceptAnimation() {
  const [playing, setPlaying] = useState(true)
  const [phase, setPhase] = useState(0)

  useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(() => setPhase((current) => (current + 1) % 4), 2200)
    return () => window.clearInterval(timer)
  }, [playing])

  const labels = ['App data', 'Host app', 'PCF control', 'Updated data']

  return (
    <div className="mt-5 overflow-hidden rounded-2xl border border-[#dedfef] bg-[#f8f7fc] dark:border-line dark:bg-[#1c1d27]">
      <div className="flex items-center justify-between border-b border-[#e5e5f1] px-4 py-3 dark:border-line">
        <div>
          <p className="text-[10px] font-bold text-[#7168a7]">Example: a custom star rating</p>
          <p className="mt-0.5 text-[9px] text-muted">{phase === 0 ? 'The app holds a number' : phase === 1 ? 'Power Apps passes it to the control' : phase === 2 ? 'The control renders four stars' : 'A new rating updates the app value'}</p>
        </div>
        <button type="button" onClick={() => setPlaying((current) => !current)} className="icon-button !h-8 !w-8" aria-label={playing ? 'Pause PCF animation' : 'Play PCF animation'}>
          {playing ? <Pause size={13} /> : <Play size={13} />}
        </button>
      </div>

      <div className="relative grid min-h-[170px] grid-cols-4 items-center gap-2 px-3 py-5">
        {labels.map((label, index) => (
          <motion.div
            key={label}
            animate={{
              y: index === phase % 4 ? [0, -5, 0] : 0,
              scale: index === phase % 4 ? [1, 1.06, 1] : 1,
            }}
            transition={{ duration: 1, repeat: playing && index === phase % 4 ? Infinity : 0 }}
            className="z-10 flex flex-col items-center gap-2 text-center"
          >
            <div className={`flex h-12 w-12 items-center justify-center rounded-2xl border shadow-sm ${index === 2 ? 'border-[#bab3d9] bg-[#eeebf8] text-[#675c9e]' : 'border-[#cfe0d1] bg-[#edf5ee] text-[#4c7657]'}`}>
              {index === 0 ? '4' : index === 1 ? 'App' : index === 2 ? '★' : '5'}
            </div>
            <span className="text-[8px] font-bold text-muted">{label}</span>
          </motion.div>
        ))}
        <svg className="absolute inset-x-3 top-0 h-full w-[calc(100%-24px)]" viewBox="0 0 600 170" preserveAspectRatio="none" aria-hidden="true">
          <path d="M70 85H530" fill="none" stroke="#cfdacf" strokeWidth="2" strokeDasharray="6 8" />
          <motion.circle
            key={phase}
            r="7"
            cy="85"
            fill="#7168a7"
            initial={{ cx: 70, opacity: 0 }}
            animate={{ cx: phase >= 3 ? [530, 70] : [70, 530], opacity: [0, 1, 1, 0] }}
            transition={{ duration: 1.8, repeat: playing ? Infinity : 0 }}
          />
        </svg>
      </div>

      <div className="border-t border-[#e5e5f1] px-4 py-3 dark:border-line">
        <AnimatePresence mode="wait">
          <motion.p key={phase} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} className="text-[10px] leading-relaxed text-muted">
            {phase === 0
              ? 'The underlying app field contains a numeric score.'
              : phase === 1
                ? 'Power Apps passes the field value and app context into the PCF control.'
                : phase === 2
                  ? 'The custom control turns that value into four highlighted stars.'
                  : 'When the user chooses five stars, the control sends 5 back to the app.'}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  )
}

export function ConceptAnimation({ topic, level = 'Beginner' }: { topic: LearningTopic; level?: Difficulty }) {
  let animation: ReactNode
  if (topic.visualization === 'tokenization') {
    animation = <TokenizationConceptAnimation />
  } else if (topic.visualization === 'pcf') {
    animation = <PcfConceptAnimation />
  } else if (topic.visualization === 'tcpip') {
    animation = <TcpIpConceptAnimation />
  } else if (topic.visualization === 'spfx') {
    animation = <SpfxConceptAnimation />
  } else if (topic.visualization === 'http') {
    animation = <HttpConceptAnimation />
  } else if (topic.visualization === 'neural') {
    animation = <NeuralConceptAnimation />
  } else if (topic.visualization === 'binary') {
    animation = <BinaryConceptAnimation />
  } else if (topic.visualization === 'solar') {
    animation = <SolarConceptAnimation />
  } else {
    animation = <GenericConceptAnimation topic={topic} level={level} />
  }

  const depthCopy = level === 'Advanced'
    ? 'Advanced view: follow relationships, edge cases, and system-level behavior.'
    : level === 'Intermediate'
      ? 'Intermediate view: connect the main parts and notice how they influence one another.'
      : 'Beginner view: focus on the core idea and one clear mental model.'

  return (
    <div key={`${topic.slug}-${level}`}>
      {animation}
      {topic.visualization !== 'generic' && (
        <div className="mt-2 rounded-xl border border-line bg-surface px-3 py-2 text-[9px] leading-relaxed text-muted">
          <span className="mr-1 font-bold text-forest">{level}:</span>{depthCopy}
        </div>
      )}
    </div>
  )
}

function GenericConceptAnimation({ topic, level }: { topic: LearningTopic; level: Difficulty }) {
  const [activeStep, setActiveStep] = useState(0)
  const [playing, setPlaying] = useState(true)
  const allStages = topic.animation?.phases?.length
    ? topic.animation.phases
    : topic.steps
  const visibleStageCount = level === 'Beginner' ? Math.min(4, allStages.length) : level === 'Intermediate' ? Math.min(6, allStages.length) : allStages.length
  const stages = allStages.slice(0, Math.max(1, visibleStageCount))

  useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(() => {
      setActiveStep((current) => (current + 1) % stages.length)
    }, 2600)
    return () => window.clearInterval(timer)
  }, [playing, stages.length])

  const allNodeLabels = topic.animation?.nodes?.length
    ? topic.animation.nodes.map((node) => node.label)
    : stages.map((step) => {
    const words = step.replace(/[.!?]$/, '').split(' ')
    return words.slice(0, 3).join(' ')
  })
  const visibleNodeCount = level === 'Beginner' ? Math.min(4, allNodeLabels.length) : level === 'Intermediate' ? Math.min(6, allNodeLabels.length) : allNodeLabels.length
  const nodeLabels = allNodeLabels.slice(0, Math.max(1, visibleNodeCount))

  return (
    <div className="mt-5 overflow-hidden rounded-2xl border border-line bg-[#f7f9f5] dark:bg-[#18221b]">
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <div>
          <p className="text-[10px] font-bold text-forest">{topic.animation?.title ?? 'Watch the idea unfold'}</p>
          <p className="mt-0.5 text-[9px] text-muted">Step {activeStep + 1} of {stages.length}</p>
        </div>
        <button
          type="button"
          onClick={() => setPlaying((current) => !current)}
          className="icon-button !h-8 !w-8"
          aria-label={playing ? 'Pause explanation animation' : 'Play explanation animation'}
        >
          {playing ? <Pause size={13} /> : <Play size={13} />}
        </button>
      </div>

      <div className="relative flex h-[126px] items-center justify-center px-4">
        {topic.animation?.kind === 'comparison' ? (
          <div className="grid w-full max-w-[420px] grid-cols-2 gap-3">
            {nodeLabels.slice(0, 2).map((label, index) => (
              <motion.div
                key={label}
                animate={{ y: activeStep % 2 === index ? [0, -4, 0] : 0, borderColor: activeStep % 2 === index ? '#85a98d' : '#dfe5dd' }}
                className="z-10 rounded-xl border bg-surface px-3 py-4 text-center"
              >
                <p className="text-[9px] font-bold">{label}</p>
              </motion.div>
            ))}
          </div>
        ) : topic.animation?.kind === 'hierarchy' ? (
          <div className="flex w-full flex-col items-center gap-3">
            {nodeLabels.slice(0, 1).map((label) => (
              <motion.div key={label} animate={{ scale: activeStep === 0 ? [1, 1.06, 1] : 1 }} className="z-10 rounded-xl border border-[#91b89a] bg-[#edf5ee] px-4 py-2 text-[9px] font-bold">{label}</motion.div>
            ))}
            <div className="flex w-full justify-around gap-2">
              {nodeLabels.slice(1).map((label, index) => (
                <motion.div key={label} animate={{ y: activeStep === index + 1 ? [0, -4, 0] : 0 }} className="z-10 min-w-0 flex-1 rounded-lg border border-line bg-surface px-2 py-2 text-center text-[8px] font-bold">{label}</motion.div>
              ))}
            </div>
          </div>
        ) : topic.animation?.kind === 'cycle' ? (
          <div className="relative h-24 w-24 rounded-full border-2 border-dashed border-[#bfd3c0]">
            {nodeLabels.map((label, index) => {
              const angle = (index / Math.max(nodeLabels.length, 1)) * Math.PI * 2 - Math.PI / 2
              return (
                <motion.div
                  key={label}
                  animate={{ scale: activeStep % nodeLabels.length === index ? [1, 1.12, 1] : 1 }}
                  className={`absolute flex h-9 w-9 items-center justify-center rounded-full border text-[7px] font-bold ${activeStep % nodeLabels.length === index ? 'border-[#85a98d] bg-[#edf5ee] text-forest' : 'border-line bg-surface text-muted'}`}
                  style={{ left: `calc(50% + ${Math.cos(angle) * 38}px - 18px)`, top: `calc(50% + ${Math.sin(angle) * 38}px - 18px)` }}
                >
                  {label.slice(0, 3)}
                </motion.div>
              )
            })}
          </div>
        ) : topic.animation?.kind === 'timeline' ? (
          <div className="flex w-full items-start overflow-x-auto px-2">
            {nodeLabels.map((label, index) => (
              <motion.div key={label} animate={{ y: activeStep === index ? [0, -5, 0] : 0 }} className="flex min-w-[82px] flex-1 flex-col items-center">
                <span className={`z-10 flex h-8 w-8 items-center justify-center rounded-full border text-[8px] font-bold ${activeStep === index ? 'border-forest bg-forest text-white' : 'border-line bg-surface text-muted'}`}>{index + 1}</span>
                <span className="mt-2 text-center text-[8px] font-bold text-muted">{label}</span>
              </motion.div>
            ))}
          </div>
        ) : topic.animation?.kind === 'network' ? (
          <div
            className="grid w-full items-center gap-2"
            style={{ gridTemplateColumns: `repeat(${Math.min(Math.max(nodeLabels.length, 2), 6)}, minmax(0, 1fr))` }}
          >
            {nodeLabels.map((label, index) => (
              <motion.div key={label} animate={{ scale: activeStep === index ? [1, 1.08, 1] : 1 }} className={`z-10 rounded-xl border px-2 py-3 text-center text-[8px] font-bold ${activeStep === index ? 'border-[#91b89a] bg-[#edf5ee] text-forest' : 'border-line bg-surface text-muted'}`}>{label}</motion.div>
            ))}
          </div>
        ) : topic.animation?.kind === 'parts' || topic.animation?.kind === 'cards' ? (
          <div className="grid w-full grid-cols-2 gap-2 sm:grid-cols-3">
            {nodeLabels.map((label, index) => (
              <motion.div key={label} animate={{ y: activeStep === index ? [0, -4, 0] : 0 }} className={`rounded-xl border px-2 py-3 text-center text-[8px] font-bold ${activeStep === index ? 'border-[#91b89a] bg-[#edf5ee] text-forest' : 'border-line bg-surface text-muted'}`}>{label}</motion.div>
            ))}
          </div>
        ) : (
          <div
            className="grid w-full items-center gap-2"
            style={{ gridTemplateColumns: `repeat(${Math.min(Math.max(nodeLabels.length, 2), 6)}, minmax(0, 1fr))` }}
          >
            {nodeLabels.map((label, index) => (
              <motion.div
                key={label}
                animate={{ scale: activeStep % nodeLabels.length === index ? [1, 1.08, 1] : 1, y: activeStep % nodeLabels.length === index ? [0, -4, 0] : 0 }}
                transition={{ duration: 1.1, repeat: playing && activeStep % nodeLabels.length === index ? Infinity : 0 }}
                className={`z-10 mx-auto flex min-h-12 w-full max-w-[100px] items-center justify-center rounded-xl border px-2 py-3 text-center text-[8px] font-bold shadow-sm ${
                  activeStep % nodeLabels.length === index ? 'border-[#8bb895] bg-[#e3f0e5] text-[#397150]' : 'border-line bg-surface text-muted'
                }`}
              >
                {label}
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence mode="wait">
        <motion.p
          key={activeStep}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -5 }}
          className="min-h-[62px] border-t border-line px-4 py-3 text-[11px] leading-[1.65] text-muted"
        >
          {stages[activeStep]}
        </motion.p>
      </AnimatePresence>
    </div>
  )
}

function HttpVisualization() {
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const flow = ['Your browser asks for the page', 'The request travels to a server', 'The server sends the page back']
  const next = () => setStep((current) => (current + 1) % flow.length)
  return (
    <div className="p-5 md:p-7">
      <div className="mb-5 flex items-center justify-between"><div><p className="text-[11px] font-bold">A request and its reply</p><p className="mt-1 text-[10px] text-muted">Tap play to follow the journey</p></div><div className="flex gap-2"><button className="icon-button !h-8 !w-8" onClick={() => { setStep(0); setPlaying(false) }} aria-label="Reset animation"><RotateCcw size={14} /></button><button className="flex h-8 items-center gap-1.5 rounded-lg bg-forest px-3 text-[10px] font-bold text-white" onClick={() => { setPlaying(!playing); if (!playing) next() }}>{playing ? <Pause size={13} /> : <Play size={13} />}{playing ? 'Pause' : 'Play'}</button></div></div>
      <div className="relative grid min-h-[150px] grid-cols-3 items-center gap-2">
        <div className="z-10 mx-auto flex flex-col items-center gap-2"><span className="flex h-14 w-14 items-center justify-center rounded-[17px] bg-surface text-[#4c7e59] shadow-sm"><Smartphone size={25} /></span><span className="text-[10px] font-bold">Your device</span></div>
        <div className="z-10 mx-auto flex flex-col items-center gap-2"><span className="flex h-14 w-14 items-center justify-center rounded-[17px] bg-surface text-[#8073b7] shadow-sm"><span className="text-[16px] font-extrabold">DNS</span></span><span className="text-[10px] font-bold">The directory</span></div>
        <div className="z-10 mx-auto flex flex-col items-center gap-2"><span className="flex h-14 w-14 items-center justify-center rounded-[17px] bg-surface text-[#c0805b] shadow-sm"><Server size={25} /></span><span className="text-[10px] font-bold">Website server</span></div>
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 600 150" preserveAspectRatio="none" aria-hidden="true">
          <path d="M110 65H475M475 88H110" stroke="#cfddcf" strokeWidth="2" strokeDasharray="5 6" />
          {step < 2 ? <motion.circle key={`req-${step}`} cx="110" cy="65" r="6" fill="#4a8d5c" animate={{ cx: [110, 475], opacity: [1, 1] }} transition={{ duration: 1.2 }} /> : <motion.circle key="reply" cx="475" cy="88" r="6" fill="#b87953" animate={{ cx: [475, 110] }} transition={{ duration: 1.2 }} />}
        </svg>
        <span className="absolute left-[17%] top-2 text-[9px] font-semibold text-[#4a8d5c]">REQUEST →</span><span className="absolute right-[17%] bottom-2 text-[9px] font-semibold text-[#b87953]">← REPLY</span>
      </div>
      <div className="flex items-center justify-between rounded-xl bg-surface px-3.5 py-3"><span className="text-[10px] font-semibold">{flow[step]}</span><button onClick={next} className="flex items-center gap-1 text-[10px] font-bold text-forest">Next <ArrowRight size={12} /></button></div>
    </div>
  )
}

function TcpIpVisualization() {
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const senderSteps = [
    { layer: 'Application', protocol: 'HTTP', payload: 'GET /index.html', result: 'Your browser writes the request.' },
    { layer: 'Transport', protocol: 'TCP', payload: 'Segment 7', result: 'TCP adds ports, sequence numbers, and reliability information.' },
    { layer: 'Internet', protocol: 'IP', payload: 'Packet', result: 'IP adds source and destination addresses for routing.' },
    { layer: 'Network access', protocol: 'Ethernet', payload: 'Frame', result: 'The local link sends the frame to the next device.' },
  ]
  const next = () => setStep((current) => (current + 1) % (senderSteps.length + 1))

  useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(() => {
      setStep((current) => (current + 1) % (senderSteps.length + 1))
    }, 1600)
    return () => window.clearInterval(timer)
  }, [playing, senderSteps.length])

  const active = step < senderSteps.length ? senderSteps[step] : null

  return (
    <div className="p-5 md:p-7">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold">A web request through the TCP/IP stack</p>
          <p className="mt-1 text-[10px] text-muted">Move down at the sender, then remove headers at the server.</p>
        </div>
        <div className="flex gap-2">
          <button className="icon-button !h-8 !w-8" onClick={() => { setStep(0); setPlaying(false) }} aria-label="Reset TCP/IP visualization"><RotateCcw size={14} /></button>
          <button className="flex h-8 items-center gap-1.5 rounded-lg bg-forest px-3 text-[10px] font-bold text-white" onClick={() => setPlaying((current) => !current)}>
            {playing ? <Pause size={13} /> : <Play size={13} />}
            {playing ? 'Pause' : 'Play'}
          </button>
        </div>
      </div>

      <div className="visual-stage grid min-h-[250px] grid-cols-[68px_1fr_68px] items-stretch gap-3 p-4 sm:grid-cols-[82px_1fr_82px] sm:p-5">
        <div className="flex flex-col items-center justify-between py-3">
          <div className="flex flex-col items-center gap-2">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#cfe0d1] bg-surface text-[#4c7e59]"><Smartphone size={22} /></span>
            <span className="text-[9px] font-bold">Sender</span>
          </div>
          <span className="text-[8px] text-muted">Encapsulate ↓</span>
        </div>

        <div className="flex flex-col justify-center gap-2">
          {senderSteps.map((item, index) => (
            <motion.button
              type="button"
              key={item.layer}
              onClick={() => { setStep(index); setPlaying(false) }}
              animate={{
                scale: step === index ? 1.02 : 1,
                borderColor: step === index ? '#85a98d' : '#dfe5dd',
              }}
              className="grid grid-cols-[1fr_auto] items-center rounded-xl border bg-surface px-3 py-2 text-left shadow-sm"
            >
              <span>
                <span className="block text-[9px] font-bold">{item.layer}</span>
                <span className="mt-0.5 block text-[8px] text-muted">{item.protocol}</span>
              </span>
              <AnimatePresence mode="wait">
                {step >= index && (
                  <motion.span
                    key={`${index}-${step}`}
                    initial={{ opacity: 0, x: -5 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0 }}
                    className="rounded-md bg-[#eef5ef] px-2 py-1 text-[8px] font-bold text-[#4c7657]"
                  >
                    {item.payload}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          ))}
        </div>

        <div className="flex flex-col items-center justify-between py-3">
          <div className="flex flex-col items-center gap-2">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#d9d3e7] bg-surface text-[#75689e]"><Server size={22} /></span>
            <span className="text-[9px] font-bold">Receiver</span>
          </div>
          <span className="text-[8px] text-muted">Decapsulate ↑</span>
        </div>
      </div>

      <div className="mt-3 flex items-start justify-between gap-3 rounded-xl bg-surface px-3.5 py-3">
        <div>
          <p className="text-[9px] font-bold uppercase tracking-[.12em] text-muted">{active ? active.layer : 'Reception complete'}</p>
          <p className="mt-1 text-[10px] font-semibold leading-relaxed">
            {active ? active.result : 'The server has removed all wrappers and can now process the HTTP request.'}
          </p>
        </div>
        <button onClick={next} className="mt-1 flex shrink-0 items-center gap-1 text-[10px] font-bold text-forest">Next <ArrowRight size={12} /></button>
      </div>
    </div>
  )
}

function SpfxVisualization() {
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const stages = [
    { label: 'SharePoint host', detail: 'Supplies the page, theme, current user, and site context.' },
    { label: 'SPFx web part', detail: 'Renders custom UI and handles user interactions.' },
    { label: 'SharePoint data', detail: 'Reads or updates lists and supported Microsoft 365 services.' },
  ]

  useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(() => setStep((current) => (current + 1) % stages.length), 1800)
    return () => window.clearInterval(timer)
  }, [playing, stages.length])

  return (
    <div className="p-5 md:p-7">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold">A custom web part inside SharePoint</p>
          <p className="mt-1 text-[10px] text-muted">Follow the data and UI from the host to the component.</p>
        </div>
        <div className="flex gap-2">
          <button className="icon-button !h-8 !w-8" onClick={() => { setStep(0); setPlaying(false) }} aria-label="Reset SPFx visualization"><RotateCcw size={14} /></button>
          <button className="flex h-8 items-center gap-1.5 rounded-lg bg-forest px-3 text-[10px] font-bold text-white" onClick={() => setPlaying((current) => !current)}>
            {playing ? <Pause size={13} /> : <Play size={13} />}
            {playing ? 'Pause' : 'Play'}
          </button>
        </div>
      </div>

      <div className="visual-stage grid min-h-[220px] grid-cols-3 items-center gap-3 px-3 py-5">
        {stages.map((stage, index) => (
          <motion.button
            type="button"
            key={stage.label}
            onClick={() => { setStep(index); setPlaying(false) }}
            animate={{ y: step === index ? [0, -5, 0] : 0, scale: step === index ? [1, 1.04, 1] : 1 }}
            transition={{ duration: 1, repeat: playing && step === index ? Infinity : 0 }}
            className={`relative z-10 min-h-[112px] rounded-2xl border p-3 text-center ${
              step === index ? 'border-[#aaa1cb] bg-[#eeebf8] dark:bg-[#28243a]' : 'border-line bg-surface'
            }`}
          >
            <span className={`mx-auto flex h-10 w-10 items-center justify-center rounded-xl text-[10px] font-extrabold ${
              index === 0 ? 'bg-[#edf5ee] text-[#4c7657]' : index === 1 ? 'bg-[#eeebf8] text-[#675c9e]' : 'bg-[#fff1e9] text-[#a66f52]'
            }`}>
              {index === 0 ? 'SP' : index === 1 ? 'Fx' : '365'}
            </span>
            <span className="mt-2 block text-[9px] font-bold">{stage.label}</span>
          </motion.button>
        ))}
      </div>

      <div className="mt-3 rounded-xl bg-surface px-3.5 py-3">
        <p className="text-[9px] font-bold uppercase tracking-[.12em] text-muted">{stages[step].label}</p>
        <p className="mt-1 text-[10px] font-semibold leading-relaxed">{stages[step].detail}</p>
      </div>
    </div>
  )
}

function NeuralVisualization() {
  const [trained, setTrained] = useState(false)
  const layers = [[0, 1, 2], [0, 1, 2, 3], [0, 1, 2]]
  return (
    <div className="p-5 md:p-7">
      <div className="mb-4 flex items-center justify-between"><div><p className="text-[11px] font-bold">A model learns from examples</p><p className="mt-1 text-[10px] text-muted">Click “Train the model” to improve its guess</p></div><button onClick={() => setTrained(!trained)} className="flex h-8 items-center gap-1.5 rounded-lg bg-forest px-3 text-[10px] font-bold text-white"><RotateCcw size={12} />{trained ? 'Reset model' : 'Train the model'}</button></div>
      <div className="visual-stage relative flex min-h-[206px] items-center justify-around px-3">
        {layers.map((layer, layerIndex) => <div key={layerIndex} className="z-10 flex flex-col justify-center gap-3">{layer.map((node) => <motion.div key={`${layerIndex}-${node}`} animate={{ scale: trained && layerIndex === 1 ? 1.12 : 1, backgroundColor: trained && layerIndex === 1 ? '#cce5d2' : '#fff' }} className={`flex h-9 w-9 items-center justify-center rounded-full border text-[9px] font-bold shadow-sm ${layerIndex === 0 ? 'border-[#c9d9c9] text-[#487653]' : layerIndex === 2 ? 'border-[#e8d7c8] text-[#a8704b]' : 'border-[#ddd6ef] text-[#7969ad]'}`}>{layerIndex === 0 ? ['●', '●', '●'][node] : layerIndex === 2 ? node === 1 ? '✓' : '·' : '∑'}</motion.div>)}</div>)}
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 600 220" preserveAspectRatio="none" aria-hidden="true">{[0, 1, 2].flatMap((a) => [0, 1, 2, 3].map((b) => <line key={`a-${a}-${b}`} x1="120" y1={52 + a * 55} x2="300" y2={30 + b * 42} stroke={trained ? '#8bb994' : '#d8e1d7'} strokeWidth={trained ? 2 : 1} />))}{[0, 1, 2, 3].flatMap((a) => [0, 1, 2].map((b) => <line key={`b-${a}-${b}`} x1="300" y1={30 + a * 42} x2="480" y2={52 + b * 55} stroke={trained ? '#a89bcf' : '#e1ddec'} strokeWidth={trained ? 2 : 1} />))}</svg>
        <span className="absolute bottom-2 left-4 text-[9px] font-semibold text-muted">Examples</span><span className="absolute bottom-2 right-4 text-[9px] font-semibold text-muted">Prediction</span>
      </div>
      <div className="mt-3 flex items-center justify-between rounded-xl bg-surface px-3.5 py-3"><span className="text-[10px] font-semibold">{trained ? 'Training helped the model spot a pattern.' : 'The model starts with a rough guess.'}</span><span className="rounded-full bg-[#f0edff] px-2 py-1 text-[9px] font-bold text-[#7668ac]">{trained ? 'Better pattern' : 'Learning'}</span></div>
    </div>
  )
}

function BinaryVisualization() {
  const values = [4, 9, 13, 18, 24, 31, 37, 42, 56, 63, 71]
  const [low, setLow] = useState(0)
  const [high, setHigh] = useState(values.length - 1)
  const [target, setTarget] = useState(42)
  const mid = Math.floor((low + high) / 2)
  const found = low <= high && values[mid] === target
  function next() {
    if (low > high || found) { setLow(0); setHigh(values.length - 1); return }
    if (values[mid] < target) setLow(mid + 1)
    else if (values[mid] > target) setHigh(mid - 1)
    else setLow(0)
  }
  return (
    <div className="p-5 md:p-7">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><p className="text-[11px] font-bold">Find a number in a sorted list</p><p className="mt-1 text-[10px] text-muted">Target: <strong className="text-ink">{target}</strong> · Compare the middle each time</p></div><div className="flex gap-2"><select value={target} onChange={(event) => { setTarget(Number(event.target.value)); setLow(0); setHigh(values.length - 1) }} className="rounded-lg border border-line bg-surface px-2 text-[10px] font-semibold"><option value={42}>Find 42</option><option value={24}>Find 24</option><option value={71}>Find 71</option></select><button onClick={next} className="flex h-8 items-center gap-1.5 rounded-lg bg-forest px-3 text-[10px] font-bold text-white"><ArrowRight size={12} />{found ? 'Again' : 'Next step'}</button></div></div>
      <div className="flex min-h-[116px] items-end justify-center gap-1.5 overflow-x-auto pb-2 sm:gap-2">
        {values.map((value, index) => {
          const discarded = index < low || index > high
          const active = index === mid && low <= high
          return <motion.div key={value} layout className={`flex h-12 w-8 shrink-0 items-center justify-center rounded-lg border text-[10px] font-bold transition-all sm:w-10 ${discarded ? 'border-transparent bg-[#eceee9] text-[#adb2aa] dark:bg-[#252d26]' : active ? 'border-[#5b9868] bg-[#dceedd] text-[#326441] ring-2 ring-[#a7cbaa]' : 'border-line bg-surface text-ink'}`}>{value}</motion.div>
        })}
      </div>
      <div className="mt-2 flex items-center justify-between rounded-xl bg-surface px-3.5 py-3"><span className="text-[10px] font-semibold">{low > high ? 'Target not found in this list.' : found ? `Found ${target}! Each step cuts the list in half.` : `Check ${values[mid]} — ${values[mid] < target ? 'keep the right half' : 'keep the left half'}.`}</span><span className="rounded-full bg-green-soft px-2 py-1 text-[9px] font-bold text-forest">{low > high ? 'Not found' : found ? 'Found' : `Check ${mid + 1}`}</span></div>
    </div>
  )
}

function SolarVisualization() {
  const [planet, setPlanet] = useState('Earth')
  const planets = [{ name: 'Mercury', size: 8, orbit: 55, color: '#b69b83', duration: 4 }, { name: 'Earth', size: 12, orbit: 91, color: '#5790be', duration: 7 }, { name: 'Jupiter', size: 18, orbit: 127, color: '#d3a16f', duration: 11 }]
  return (
    <div className="p-5 md:p-7">
      <div className="mb-4"><p className="text-[11px] font-bold">Gravity keeps planets in motion</p><p className="mt-1 text-[10px] text-muted">Select a planet to learn about its path</p></div>
      <div className="visual-stage relative flex h-[228px] items-center justify-center overflow-hidden">
        <div className="absolute h-7 w-7 rounded-full bg-[#f8c963] shadow-[0_0_30px_8px_rgba(248,201,99,.25)]" />
        {planets.map((item) => <motion.div key={item.name} className="absolute rounded-full border border-[#d6dfd5] dark:border-[#455448]" style={{ left: '50%', top: '50%', width: item.orbit * 2, height: item.orbit * 2, marginLeft: -item.orbit, marginTop: -item.orbit }} animate={{ rotate: 360 }} transition={{ duration: item.duration, repeat: Infinity, ease: 'linear' }}><button aria-label={`Select ${item.name}`} onClick={() => setPlanet(item.name)} className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ width: item.size, height: item.size, background: item.color }} /></motion.div>)}
        <div className="absolute bottom-3 left-4 flex gap-2">{planets.map((item) => <button key={item.name} onClick={() => setPlanet(item.name)} className={`rounded-full border px-2 py-1 text-[9px] font-semibold ${planet === item.name ? 'border-forest bg-green-soft text-forest' : 'border-line bg-surface text-muted'}`}>{item.name}</button>)}</div>
        <span className="absolute right-4 top-3 flex items-center gap-1 text-[9px] text-muted"><ArrowDown size={11} /> Gravity pulls inward</span>
      </div>
      <div className="mt-3 flex items-center justify-between rounded-xl bg-surface px-3.5 py-3"><span className="text-[10px] font-semibold">{planet} stays in orbit as gravity pulls and motion carries it forward.</span><span className="rounded-full bg-[#fff3dc] px-2 py-1 text-[9px] font-bold text-[#a47b28]">Orbiting</span></div>
    </div>
  )
}

function TokenizationVisualization() {
  const [phase, setPhase] = useState(0)
  const [playing, setPlaying] = useState(false)
  const textPieces = [
    { piece: 'The', id: '419' },
    { piece: 'curious', id: '8492' },
    { piece: 'cat', id: '2421' },
    { piece: 'learn', id: '4065' },
    { piece: '##ing', id: '2119' },
  ]

  useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(() => setPhase((current) => (current + 1) % 3), 1800)
    return () => window.clearInterval(timer)
  }, [playing])

  return (
    <div className="p-5 md:p-7">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <p className="text-[11px] font-bold">Turn one sentence into model pieces</p>
          <p className="mt-1 text-[10px] text-muted">Example: “The curious cat is learning.”</p>
        </div>
        <div className="flex gap-2">
          <button className="icon-button !h-8 !w-8" onClick={() => { setPhase(0); setPlaying(false) }} aria-label="Reset tokenization">
            <RotateCcw size={14} />
          </button>
          <button className="flex h-8 items-center gap-1.5 rounded-lg bg-forest px-3 text-[10px] font-bold text-white" onClick={() => setPlaying((current) => !current)}>
            {playing ? <Pause size={13} /> : <Play size={13} />}
            {playing ? 'Pause' : 'Play'}
          </button>
        </div>
      </div>

      <div className="visual-stage min-h-[220px] px-4 py-5">
        <motion.div
          layout
          className="mx-auto w-fit rounded-xl border border-line bg-surface px-4 py-3 text-center shadow-sm"
          animate={{ opacity: phase === 0 ? 1 : 0.72, y: phase === 0 ? 0 : -4 }}
        >
          <p className="text-[9px] font-bold uppercase tracking-[.12em] text-muted">Sentence</p>
          <p className="mt-1 text-[12px] font-bold">The curious cat is learning.</p>
        </motion.div>

        <motion.div
          animate={{ opacity: phase >= 1 ? 1 : 0, y: phase >= 1 ? 0 : 10 }}
          className="mt-5 flex flex-wrap justify-center gap-2"
        >
          {textPieces.map((item, index) => (
            <motion.div
              key={item.piece}
              animate={{ scale: phase === 1 && index === 3 ? [1, 1.08, 1] : 1 }}
              transition={{ duration: 0.8, repeat: playing && phase === 1 && index === 3 ? Infinity : 0 }}
              className="flex flex-col items-center"
            >
              <span className={`rounded-lg border px-2.5 py-2 text-[10px] font-bold ${phase === 2 ? 'border-[#bab3d9] bg-[#eeebf8] text-[#675c9e]' : 'border-[#cfe0d1] bg-[#edf5ee] text-[#4c7657]'}`}>
                {item.piece}
              </span>
              {phase === 2 && (
                <motion.span initial={{ opacity: 0, y: -3 }} animate={{ opacity: 1, y: 0 }} className="mt-1 text-[8px] font-semibold text-muted">
                  ID {item.id}
                </motion.span>
              )}
            </motion.div>
          ))}
        </motion.div>
      </div>

      <div className="mt-3 flex items-center justify-between rounded-xl bg-surface px-3.5 py-3">
        <span className="text-[10px] font-semibold">
          {phase === 0
            ? 'First, the tokenizer reads the whole sentence.'
            : phase === 1
              ? 'Next, it splits rare or long words into familiar pieces.'
              : 'Finally, each token becomes a vocabulary ID for the model.'}
        </span>
        <span className="ml-3 shrink-0 rounded-full bg-[#eeebf8] px-2 py-1 text-[9px] font-bold text-[#675c9e]">
          {phase === 0 ? 'Read' : phase === 1 ? 'Split' : 'Encode'}
        </span>
      </div>
    </div>
  )
}

function PcfVisualization() {
  const [rating, setRating] = useState(4)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(() => setRating((current) => current === 5 ? 1 : current + 1), 900)
    return () => window.clearInterval(timer)
  }, [playing])

  return (
    <div className="p-5 md:p-7">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <p className="text-[11px] font-bold">A custom control connected to app data</p>
          <p className="mt-1 text-[10px] text-muted">Example: customer rating control</p>
        </div>
        <button className="flex h-8 items-center gap-1.5 rounded-lg bg-forest px-3 text-[10px] font-bold text-white" onClick={() => setPlaying((current) => !current)}>
          {playing ? <Pause size={13} /> : <Play size={13} />}
          {playing ? 'Pause' : 'Animate'}
        </button>
      </div>

      <div className="visual-stage grid min-h-[220px] grid-cols-[1fr_1.25fr] items-center gap-4 p-4 sm:gap-8 sm:p-7">
        <div className="rounded-2xl border border-line bg-surface p-4 shadow-sm">
          <p className="text-[9px] font-bold uppercase tracking-[.12em] text-muted">App field</p>
          <motion.div
            key={rating}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="mt-2 text-[30px] font-extrabold text-forest"
          >
            {rating}
          </motion.div>
          <p className="mt-1 text-[9px] text-muted">Customer score</p>
        </div>

        <motion.div
          animate={{ borderColor: playing ? ['#d4d5e8', '#8a82b7', '#d4d5e8'] : '#d4d5e8' }}
          transition={{ duration: 1.8, repeat: playing ? Infinity : 0 }}
          className="rounded-2xl border border-[#d4d5e8] bg-surface p-4 shadow-sm"
        >
          <p className="text-[9px] font-bold uppercase tracking-[.12em] text-muted">PCF star control</p>
          <div className="mt-3 flex gap-1.5">
            {[1, 2, 3, 4, 5].map((star) => (
              <motion.button
                key={star}
                onClick={() => { setPlaying(false); setRating(star) }}
                aria-label={`Set rating to ${star}`}
                animate={{ scale: star <= rating ? [1, 1.12, 1] : 1, opacity: star <= rating ? 1 : 0.28 }}
                transition={{ duration: 0.35 }}
                className="text-[22px] leading-none text-[#776dab]"
              >
                ★
              </motion.button>
            ))}
          </div>
          <p className="mt-3 text-[9px] text-muted">{rating === 1 ? 'Needs attention' : rating < 4 ? 'Could improve' : rating === 4 ? 'Healthy customer' : 'Excellent customer'}</p>
        </motion.div>
      </div>

      <div className="mt-3 flex items-center justify-between rounded-xl bg-surface px-3.5 py-3">
        <span className="text-[10px] font-semibold">The control changes what users see, while the app still stores a normal number.</span>
        <span className="ml-3 shrink-0 rounded-full bg-[#eeebf8] px-2 py-1 text-[9px] font-bold text-[#675c9e]">Bound value: {rating}</span>
      </div>
    </div>
  )
}

function GenericVisualization({ topic, level }: { topic: LearningTopic; level: Difficulty }) {
  const [activeStep, setActiveStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const allStages = topic.animation?.phases?.length ? topic.animation.phases : topic.steps
  const visibleStageCount = level === 'Beginner' ? Math.min(4, allStages.length) : level === 'Intermediate' ? Math.min(6, allStages.length) : allStages.length
  const stages = allStages.slice(0, Math.max(1, visibleStageCount))
  const allNodes = topic.animation?.nodes?.length ? topic.animation.nodes : topic.steps.map((step, index) => ({
    label: `Step ${index + 1}`,
    detail: step,
  }))
  const visibleNodeCount = level === 'Beginner' ? Math.min(4, allNodes.length) : level === 'Intermediate' ? Math.min(6, allNodes.length) : allNodes.length
  const nodes = allNodes.slice(0, Math.max(1, visibleNodeCount))

  useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(() => {
      setActiveStep((current) => (current + 1) % stages.length)
    }, 2200)
    return () => window.clearInterval(timer)
  }, [playing, stages.length])

  const nextStep = () => setActiveStep((current) => (current + 1) % stages.length)

  return (
    <div className="p-5 md:p-7">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold">{topic.animation?.title ?? `${topic.title}: follow the idea`}</p>
          <p className="mt-1 text-[10px] text-muted">Select a part or let the teacher guide you</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            className="icon-button !h-8 !w-8"
            onClick={() => { setActiveStep(0); setPlaying(false) }}
            aria-label={`Reset ${topic.title} simulation`}
          >
            <RotateCcw size={14} />
          </button>
          <button
            type="button"
            className="flex h-8 items-center gap-1.5 rounded-lg bg-forest px-3 text-[10px] font-bold text-white"
            onClick={() => setPlaying((current) => !current)}
          >
            {playing ? <Pause size={13} /> : <Play size={13} />}
            {playing ? 'Pause' : 'Play'}
          </button>
        </div>
      </div>

      <div className="visual-stage relative min-h-[230px] overflow-hidden p-4 sm:p-5">
        <motion.div
          key={topic.slug}
          initial={{ scale: 0.96, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="mx-auto w-fit max-w-full rounded-2xl border border-[#cfe0d1] bg-surface px-4 py-3 text-center shadow-sm"
        >
          <p className="text-[8px] font-bold uppercase tracking-[.14em] text-muted">Topic</p>
          <p className="mt-1 text-[12px] font-bold text-forest">{topic.title}</p>
        </motion.div>

        {topic.animation?.kind === 'cycle' ? (
          <div className="relative mx-auto mt-5 h-[150px] w-[150px] rounded-full border-2 border-dashed border-[#bfd3c0]">
            {nodes.map((node, index) => {
              const angle = (index / Math.max(nodes.length, 1)) * Math.PI * 2 - Math.PI / 2
              return (
                <button
                  type="button"
                  key={`${node.label}-${index}`}
                  onClick={() => { setActiveStep(index); setPlaying(false) }}
                  className={`absolute flex h-10 w-10 items-center justify-center rounded-full border text-[7px] font-bold ${
                    activeStep === index ? 'border-[#85a98d] bg-[#edf5ee] text-forest' : 'border-line bg-surface text-muted'
                  }`}
                  style={{ left: `calc(50% + ${Math.cos(angle) * 70}px - 20px)`, top: `calc(50% + ${Math.sin(angle) * 70}px - 20px)` }}
                >
                  {node.label.slice(0, 5)}
                </button>
              )
            })}
          </div>
        ) : topic.animation?.kind === 'comparison' ? (
          <div className="mt-5 grid grid-cols-2 gap-3">
            {nodes.slice(0, 2).map((node, index) => (
              <button type="button" key={`${node.label}-${index}`} onClick={() => { setActiveStep(index); setPlaying(false) }} className={`min-h-[92px] rounded-2xl border p-4 text-center ${activeStep === index ? 'border-[#91b89a] bg-[#edf5ee] dark:bg-[#213126]' : 'border-line bg-surface text-muted'}`}>
                <span className="block text-[10px] font-bold text-ink">{node.label}</span>
                {node.detail && <span className="mt-2 block text-[8px] leading-relaxed">{node.detail}</span>}
              </button>
            ))}
          </div>
        ) : topic.animation?.kind === 'network' ? (
          <div
            className="mt-5 grid grid-cols-1 gap-2"
            style={{ gridTemplateColumns: `repeat(${Math.min(Math.max(nodes.length, 2), 6)}, minmax(0, 1fr))` }}
          >
            {nodes.map((node, index) => (
              <button type="button" key={`${node.label}-${index}`} onClick={() => { setActiveStep(index); setPlaying(false) }} className={`relative min-h-[92px] rounded-2xl border p-3 text-center ${activeStep === index ? 'border-[#91b89a] bg-[#edf5ee] dark:bg-[#213126]' : 'border-line bg-surface text-muted'}`}>
                <span className="mx-auto flex h-8 w-8 items-center justify-center rounded-full bg-surface text-[9px] font-bold">{index + 1}</span>
                <span className="mt-2 block text-[9px] font-bold text-ink">{node.label}</span>
                {node.detail && <span className="mt-1 block text-[8px] leading-relaxed">{node.detail}</span>}
              </button>
            ))}
          </div>
        ) : topic.animation?.kind === 'timeline' ? (
          <div className="mt-5 flex items-start overflow-x-auto px-2">
            {nodes.map((node, index) => (
              <button type="button" key={`${node.label}-${index}`} onClick={() => { setActiveStep(index); setPlaying(false) }} className="flex min-w-[105px] flex-1 flex-col items-center">
                <span className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full border text-[9px] font-bold ${activeStep === index ? 'border-forest bg-forest text-white' : 'border-line bg-surface text-muted'}`}>{index + 1}</span>
                {index < nodes.length - 1 && <span className="absolute mt-4 h-px w-[105px] translate-x-1/2 border-t border-dashed border-[#bfd3c0]" />}
                <span className="mt-2 text-[9px] font-bold text-ink">{node.label}</span>
                {node.detail && <span className="mt-1 text-[8px] leading-relaxed text-muted">{node.detail}</span>}
              </button>
            ))}
          </div>
        ) : topic.animation?.kind === 'hierarchy' ? (
          <div className="mt-5 flex flex-col items-center gap-3">
            {nodes.slice(0, 1).map((node, index) => (
              <button type="button" key={node.label} onClick={() => { setActiveStep(index); setPlaying(false) }} className={`rounded-xl border px-5 py-3 text-[9px] font-bold ${activeStep === index ? 'border-[#91b89a] bg-[#edf5ee] text-forest' : 'border-line bg-surface'}`}>{node.label}</button>
            ))}
            <div className="grid w-full grid-cols-2 gap-2 sm:grid-cols-4">
              {nodes.slice(1).map((node, index) => (
                <button type="button" key={`${node.label}-${index}`} onClick={() => { setActiveStep(index + 1); setPlaying(false) }} className={`rounded-xl border px-2 py-3 text-[8px] font-bold ${activeStep === index + 1 ? 'border-[#91b89a] bg-[#edf5ee] text-forest' : 'border-line bg-surface text-muted'}`}>{node.label}</button>
              ))}
            </div>
          </div>
        ) : (
          <div
            className="mt-5 grid grid-cols-2 gap-2"
            style={{ gridTemplateColumns: `repeat(${Math.min(Math.max(nodes.length, 2), 6)}, minmax(0, 1fr))` }}
          >
            {nodes.map((node, index) => (
              <button type="button" key={`${node.label}-${index}`} onClick={() => { setActiveStep(index); setPlaying(false) }} className={`min-h-[88px] rounded-xl border p-3 text-left ${activeStep === index ? 'border-[#91b89a] bg-[#edf5ee] shadow-sm dark:bg-[#213126]' : 'border-line bg-surface text-muted'}`}>
                <span className="mb-2 flex h-5 w-5 items-center justify-center rounded-full border border-line bg-surface text-[8px] font-bold">{index + 1}</span>
                <span className="block text-[9px] font-bold text-ink">{node.label}</span>
                {node.detail && <span className="mt-1 block text-[8px] leading-relaxed">{node.detail}</span>}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="mt-3 flex items-start justify-between gap-3 rounded-xl bg-surface px-3.5 py-3">
        <div>
          <p className="text-[9px] font-bold uppercase tracking-[.12em] text-muted">Current stage</p>
          <p className="mt-1 text-[10px] font-semibold leading-relaxed">{stages[activeStep]}</p>
          {topic.examples.length > 0 && (
            <p className="mt-2 text-[9px] leading-relaxed text-muted">{topic.examples[activeStep % topic.examples.length]}</p>
          )}
        </div>
        <button
          type="button"
          onClick={nextStep}
          className="mt-1 flex shrink-0 items-center gap-1 text-[10px] font-bold text-forest"
        >
          Next <ArrowRight size={12} />
        </button>
      </div>
    </div>
  )
}

export function Visualization({ topic, level = 'Beginner' }: { topic: LearningTopic; level?: Difficulty }) {
  switch (topic.visualization) {
    case 'http': return <HttpVisualization />
    case 'tcpip': return <TcpIpVisualization />
    case 'spfx': return <SpfxVisualization />
    case 'neural': return <NeuralVisualization />
    case 'binary': return <BinaryVisualization />
    case 'solar': return <SolarVisualization />
    case 'tokenization': return <TokenizationVisualization />
    case 'pcf': return <PcfVisualization />
    default: return <GenericVisualization topic={topic} level={level} />
  }
}
