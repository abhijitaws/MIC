import {Box, Button, Card, Flex, Grid, Label, Select, Stack, Text, TextInput} from '@sanity/ui'
import {useEffect, useMemo, useState} from 'react'
import {set, unset, type StringInputProps} from 'sanity'
import {
  defaultGradient,
  gradientCss,
  gradientPresets,
  parseGradient,
  resolveGradient,
  type GradientStop,
  type GradientValue,
} from './gradient'

const checker =
  'linear-gradient(45deg, #d9d9d9 25%, transparent 25%), linear-gradient(-45deg, #d9d9d9 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #d9d9d9 75%), linear-gradient(-45deg, transparent 75%, #d9d9d9 75%)'

function stopId(stop: GradientStop, index: number) {
  return `${stop.color}-${stop.position}-${index}`
}

export function GradientInput(props: StringInputProps) {
  const {value, onChange, readOnly} = props
  const css = resolveGradient(value)
  const parsed = useMemo(() => parseGradient(value), [value])
  const [gradient, setGradient] = useState<GradientValue>(parsed || defaultGradient)
  const [angleText, setAngleText] = useState(String((parsed || defaultGradient).angle))

  useEffect(() => {
    if (parsed) {
      setGradient(parsed)
      setAngleText(String(parsed.angle))
    }
  }, [parsed])

  const commit = (next: string) => {
    onChange(next ? set(next) : unset())
  }

  const update = (next: GradientValue) => {
    setGradient(next)
    commit(gradientCss(next))
  }

  const updateStop = (index: number, patch: Partial<GradientStop>) => {
    update({
      ...gradient,
      stops: gradient.stops.map((stop, stopIndex) => (stopIndex === index ? {...stop, ...patch} : stop)),
    })
  }

  return (
    <Stack gap={3}>
      <Card border radius={2} overflow="hidden">
        <Box style={{position: 'relative', height: 56}}>
          <Box
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: '#fff',
              backgroundImage: checker,
              backgroundPosition: '0 0, 0 6px, 6px -6px, -6px 0',
              backgroundSize: '12px 12px',
            }}
          />
          <Box style={{position: 'absolute', inset: 0, background: css || 'transparent'}} />
        </Box>
      </Card>

      <Grid gridTemplateColumns={2} gap={2}>
        {gradientPresets.map((preset) => (
          <Button
            key={preset.title}
            mode={css === preset.value ? 'default' : 'ghost'}
            disabled={readOnly}
            onClick={() => commit(preset.value)}
            padding={2}
            text={preset.title}
          />
        ))}
      </Grid>

      <Flex gap={2}>
        <Stack gap={2} flex={1}>
          <Label size={1}>Type</Label>
          <Select
            disabled={readOnly}
            value={gradient.type}
            onChange={(event) =>
              update({...gradient, type: event.currentTarget.value === 'radial' ? 'radial' : 'linear'})
            }
          >
            <option value="linear">Linear</option>
            <option value="radial">Radial</option>
          </Select>
        </Stack>
        {gradient.type === 'linear' && (
          <Stack gap={2} flex={1}>
            <Label size={1}>Angle</Label>
            <TextInput
              disabled={readOnly}
              type="number"
              value={angleText}
              onChange={(event) => {
                const raw = event.currentTarget.value
                setAngleText(raw)
                if (raw === '' || raw === '-' || raw === '-.') return
                const next = Number(raw)
                if (!Number.isFinite(next)) return
                update({...gradient, angle: Math.min(360, Math.max(-360, next))})
              }}
            />
          </Stack>
        )}
      </Flex>

      <Stack gap={3}>
        {gradient.stops.map((stop, index) => (
          <Card key={stopId(stop, index)} border padding={3} radius={2}>
            <Grid gridTemplateColumns={4} gap={2}>
              <Stack gap={2}>
                <Label size={1}>Color</Label>
                <TextInput
                  disabled={readOnly}
                  type="color"
                  value={stop.color}
                  onChange={(event) => updateStop(index, {color: event.currentTarget.value})}
                />
              </Stack>
              <Stack gap={2}>
                <Label size={1}>Opacity</Label>
                <TextInput
                  disabled={readOnly}
                  type="number"
                  value={Math.round(stop.opacity * 100)}
                  onChange={(event) =>
                    updateStop(index, {
                      opacity: Math.min(100, Math.max(0, Number(event.currentTarget.value) || 0)) / 100,
                    })
                  }
                />
              </Stack>
              <Stack gap={2}>
                <Label size={1}>Position</Label>
                <TextInput
                  disabled={readOnly}
                  type="number"
                  value={Math.round(stop.position)}
                  onChange={(event) =>
                    updateStop(index, {
                      position: Math.min(100, Math.max(0, Number(event.currentTarget.value) || 0)),
                    })
                  }
                />
              </Stack>
              <Flex align="flex-end">
                <Button
                  disabled={readOnly || gradient.stops.length < 3}
                  mode="ghost"
                  tone="critical"
                  text="Remove"
                  onClick={() =>
                    update({...gradient, stops: gradient.stops.filter((_, stopIndex) => stopIndex !== index)})
                  }
                />
              </Flex>
            </Grid>
          </Card>
        ))}
      </Stack>

      <Flex gap={2}>
        <Button
          disabled={readOnly}
          mode="ghost"
          text="Add stop"
          onClick={() =>
            update({
              ...gradient,
              stops: [...gradient.stops, {color: '#000000', opacity: 0.5, position: 50}],
            })
          }
        />
        <Button disabled={readOnly || !css} mode="ghost" tone="critical" text="Clear" onClick={() => commit('')} />
      </Flex>

      {css && (
        <Text muted size={1}>
          {css}
        </Text>
      )}
    </Stack>
  )
}
