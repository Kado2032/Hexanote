"use client"
import React from 'react'
import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from "@/components/ui/combobox"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"

const frameworks = [
  "Next.js",
  "Rails",
  "Nuxt.js",
  "Ruby",
  "C/C++",
  "C#",
  "Python",
  "Rust"
] as const

export default function page() {

  const anchor = useComboboxAnchor()

  return (
    <div className='container mt-10 mx-auto'>
      <h1 className='text-2xl font-bold'>New Article</h1>
      <Separator className='mb-5 mt-2' />
      <Field className='mb-5'>
        <FieldLabel>Title</FieldLabel>
        <Input type="text" placeholder="Type Article Title"/>
      </Field>
      <Field className='mt-5 mb-5'>
        <FieldLabel htmlFor="textarea-message">Body</FieldLabel>
        <Textarea id="textarea-message" placeholder="Type your message here." className='min-h-150' />
      </Field>
      <Combobox multiple autoHighlight items={frameworks} defaultValue={[frameworks[0]]}>
        <FieldLabel className='mb-3'>Tags</FieldLabel>
        <ComboboxChips ref={anchor} className="w-full max-w-xs">
          <ComboboxValue>
            {(values) => (
              <React.Fragment>
                {values.map((value: string) => (
                  <ComboboxChip key={value}>{value}</ComboboxChip>
                ))}
                <ComboboxChipsInput />
              </React.Fragment>
            )}
          </ComboboxValue>
        </ComboboxChips>
        <ComboboxContent anchor={anchor}>
          <ComboboxEmpty>No items found.</ComboboxEmpty>
          <ComboboxList>
            {(item) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      <div className="flex items-center space-x-2 mt-5">
        <Switch id="airplane-mode" />
        <Label htmlFor="airplane-mode">Published ?</Label>
      </div>
      <Button className='mt-5 mb-5 w-full'>Submmision</Button>
    </div>
  )
}