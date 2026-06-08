import React from "react"
import { Button, SIZE } from "baseui/button"
import { useEditor, useActiveObject } from "@layerhub-io/react"
import { FontItem } from "~/interfaces/common"
import { loadFonts } from "~/utils/fonts"
import { IStaticText } from "@layerhub-io/types"
import { nanoid } from "nanoid"
import { Block } from "baseui/block"
import Scrollable from "~/components/Scrollable"
import useSetIsSidebarOpen from "~/hooks/useSetIsSidebarOpen"
import useAppContext from "~/hooks/useAppContext"
import { ChevronDown, Delete } from "baseui/icon"
import { StatefulPopover, PLACEMENT } from "baseui/popover"
import { HexColorPicker } from "react-colorful"
import Scrollbar from "@layerhub-io/react-custom-scrollbar"
import { FONT_SIZES, SAMPLE_FONTS } from "~/constants/editor"
import { getTextProperties } from "~/views/DesignEditor/utils/text"

import TextAlignJustify from "~/components/Icons/TextAlignJustify"
import TextAlignLeft from "~/components/Icons/TextAlignLeft"
import TextAlignRight from "~/components/Icons/TextAlignRight"
import TextAlignCenter from "~/components/Icons/TextAlignCenter"

// Custom SVG Icons matching the design
const PaintBucketIcon = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m14 2-4 4 3.5 3.5-3.5 3.5H3v6h8l8-8-7-7Z" />
    <path d="M3 13h10" />
    <path d="M17 17a2 2 0 1 1-4 0c0-1.6 2-4 2-4s2 2.4 2 4Z" fill="currentColor" stroke="none" />
  </svg>
)

const BorderIcon = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="4" y="4" width="16" height="16" rx="2" />
  </svg>
)

const Text = () => {
  const editor = useEditor()
  const activeObject = useActiveObject() as Required<IStaticText>
  const setIsSidebarOpen = useSetIsSidebarOpen()
  const { setActiveSubMenu } = useAppContext()
  const [isOpen, setIsOpen] = React.useState(true)

  const [state, setState] = React.useState<any>({
    family: "MRS EAVES PETIT CAPS",
    bold: false,
    italic: false,
    fontSize: 42,
    color: "#8c8cf9",
    textAlign: "center",
  })

  // Synchronize state with active object
  React.useEffect(() => {
    if (activeObject && activeObject.type === "StaticText") {
      const textProperties = getTextProperties(activeObject, SAMPLE_FONTS)
      setState({
        family: textProperties.family,
        bold: textProperties.bold,
        italic: textProperties.italic,
        fontSize: activeObject.fontSize,
        color: activeObject.fill,
        textAlign: activeObject.textAlign,
      })
    }
  }, [activeObject])

  React.useEffect(() => {
    let watcher = async () => {
      if (activeObject && activeObject.type === "StaticText") {
        const textProperties = getTextProperties(activeObject, SAMPLE_FONTS)
        setState({
          family: textProperties.family,
          bold: textProperties.bold,
          italic: textProperties.italic,
          fontSize: activeObject.fontSize,
          color: activeObject.fill,
          textAlign: activeObject.textAlign,
        })
      }
    }
    if (editor) {
      editor.on("history:changed", watcher)
    }
    return () => {
      if (editor) {
        editor.off("history:changed", watcher)
      }
    }
  }, [editor, activeObject])

  const addObject = async () => {
    if (editor) {
      const font: FontItem = {
        name: "OpenSans-Regular",
        url: "https://fonts.gstatic.com/s/opensans/v27/memSYaGs126MiZpBA-UvWbX2vVnXBbObj2OVZyOOSr4dVJWUgsjZ0C4nY1M2xLER.ttf",
      }
      await loadFonts([font])
      const options = {
        id: nanoid(),
        type: "StaticText",
        width: 420,
        text: "Add some text",
        fontSize: 42,
        fontFamily: font.name,
        textAlign: "center",
        fontStyle: "normal",
        fontURL: font.url,
        fill: "#8c8cf9",
        metadata: {},
      }
      editor.objects.add<IStaticText>(options)
    }
  }

  const handleFontSizeChange = (size: number) => {
    if (editor && activeObject) {
      editor.objects.update({ fontSize: size })
      setState((s: any) => ({ ...s, fontSize: size }))
    }
  }

  const handleColorChange = (color: string) => {
    if (editor && activeObject) {
      editor.objects.update({ fill: color })
      setState((s: any) => ({ ...s, color }))
    }
  }

  const handleAlignChange = (align: string) => {
    if (editor && activeObject) {
      editor.objects.update({ textAlign: align })
      setState((s: any) => ({ ...s, textAlign: align }))
    }
  }

  const makeBold = React.useCallback(async () => {
    if (!editor || !activeObject) return
    const textProperties = getTextProperties(activeObject, SAMPLE_FONTS)
    if (state.bold) {
      let desiredFont

      if (state.italic) {
        desiredFont = textProperties.styleOptions.options.find((option) => {
          const postscript_names = option.postscript_name.split("-")
          return postscript_names[postscript_names.length - 1].match(/^Italic$/)
        })
      } else {
        desiredFont = textProperties.styleOptions.options.find((option) => {
          const postscript_names = option.postscript_name.split("-")
          return postscript_names[postscript_names.length - 1].match(/^Regular$/)
        })
      }

      if (desiredFont) {
        const font = {
          name: desiredFont.postscript_name,
          url: desiredFont.url,
        }
        await loadFonts([font])
        editor.objects.update({
          fontFamily: desiredFont.postscript_name,
          fontURL: font.url,
        })
        setState((s: any) => ({ ...s, bold: false }))
      }
    } else {
      let desiredFont
      if (state.italic) {
        desiredFont = textProperties.styleOptions.options.find((option) => {
          const postscript_names = option.postscript_name.split("-")
          return postscript_names[postscript_names.length - 1].match(/^BoldItalic$/)
        })
      } else {
        desiredFont = textProperties.styleOptions.options.find((option) => {
          const postscript_names = option.postscript_name.split("-")
          return postscript_names[postscript_names.length - 1].match(/^Bold$/)
        })
      }

      if (desiredFont) {
        const font = {
          name: desiredFont.postscript_name,
          url: desiredFont.url,
        }
        await loadFonts([font])
        editor.objects.update({
          fontFamily: desiredFont.postscript_name,
          fontURL: font.url,
        })
        setState((s: any) => ({ ...s, bold: true }))
      }
    }
  }, [editor, activeObject, state.bold, state.italic])

  const makeItalic = React.useCallback(async () => {
    if (!editor || !activeObject) return
    const textProperties = getTextProperties(activeObject, SAMPLE_FONTS)
    if (state.italic) {
      let desiredFont
      if (state.bold) {
        desiredFont = textProperties.styleOptions.options.find((option) => {
          const postscript_names = option.postscript_name.split("-")
          return postscript_names[postscript_names.length - 1].match(/^Bold$/)
        })
      } else {
        desiredFont = textProperties.styleOptions.options.find((option) => {
          const postscript_names = option.postscript_name.split("-")
          return postscript_names[postscript_names.length - 1].match(/^Regular$/)
        })
      }

      if (desiredFont) {
        const font = {
          name: desiredFont.postscript_name,
          url: desiredFont.url,
        }
        await loadFonts([font])
        editor.objects.update({
          fontFamily: desiredFont.postscript_name,
          fontURL: font.url,
        })
        setState((s: any) => ({ ...s, italic: false }))
      }
    } else {
      let desiredFont
      if (state.bold) {
        desiredFont = textProperties.styleOptions.options.find((option) => {
          const postscript_names = option.postscript_name.split("-")
          return postscript_names[postscript_names.length - 1].match(/^BoldItalic$/)
        })
      } else {
        desiredFont = textProperties.styleOptions.options.find((option) => {
          const postscript_names = option.postscript_name.split("-")
          return postscript_names[postscript_names.length - 1].match(/^Italic$/)
        })
      }

      if (desiredFont) {
        const font = {
          name: desiredFont.postscript_name,
          url: desiredFont.url,
        }
        await loadFonts([font])
        editor.objects.update({
          fontFamily: desiredFont.postscript_name,
          fontURL: font.url,
        })
        setState((s: any) => ({ ...s, italic: true }))
      }
    }
  }, [editor, activeObject, state.bold, state.italic])

  return (
    <Block $style={{ flex: 1, display: "flex", flexDirection: "column" }}>
      <Block
        $style={{
          display: "flex",
          alignItems: "center",
          fontWeight: 600,
          fontSize: "20px",
          justifyContent: "space-between",
          padding: "1.5rem 1.5rem 1rem",
        }}
      >
        <Block>Text</Block>

        <Block onClick={() => setIsSidebarOpen(false)} $style={{ cursor: "pointer", display: "flex" }}>
          <Delete size={24} />
        </Block>
      </Block>
      <Scrollable>
        <Block padding="0 1.5rem">
          <Button
            onClick={addObject}
            size={SIZE.compact}
            overrides={{
              Root: {
                style: {
                  width: "100%",
                  borderRadius: "100px",
                  backgroundColor: "#f5f5f3",
                  color: "#000000",
                  fontWeight: 600,
                  fontSize: "16px",
                  height: "48px",
                  border: "none",
                  ":hover": {
                    backgroundColor: "#e8e8e5",
                  },
                },
              },
            }}
          >
            Add Text
          </Button>

          {/* Accordion/Collapsible Section */}
          <Block
            onClick={() => setIsOpen(!isOpen)}
            $style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "1.5rem 0 1rem",
              cursor: "pointer",
              fontWeight: 600,
              fontSize: "16px",
              userSelect: "none",
            }}
          >
            <Block>Text Tools</Block>
            <ChevronDown
              size={22}
              style={{
                transform: isOpen ? "rotate(0deg)" : "rotate(-90deg)",
                transition: "transform 0.2s",
              }}
            />
          </Block>

          {isOpen && (
            <Block>
              {/* Text styles */}
              <Block $style={{ fontSize: "14px", color: "#757575", padding: "0.25rem 0", marginBottom: "0.25rem" }}>
                Text styles
              </Block>

              {/* Font Family selector dropdown */}
              <Block
                onClick={() => setActiveSubMenu("FontSelector")}
                $style={{
                  backgroundColor: "#f5f5f3",
                  borderRadius: "4px",
                  padding: "0.5rem 1rem",
                  cursor: "pointer",
                  fontWeight: 500,
                  fontSize: "14px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: "0.5rem",
                }}
              >
                <Block $style={{ fontFamily: "Uber Move Text", textTransform: "uppercase" }}>
                  {state.family}
                </Block>
                <ChevronDown size={20} color="#6a0dad" />
              </Block>

              {/* Font Size & Color picker row */}
              <Block $style={{ display: "grid", gridTemplateColumns: "1fr 1.2fr", gap: "0.5rem", marginBottom: "0.5rem" }}>
                {/* Font Size Select */}
                <StatefulPopover
                  placement={PLACEMENT.bottomLeft}
                  content={({ close }) => (
                    <Scrollbar style={{ height: "200px", width: "80px" }}>
                      <Block backgroundColor="#ffffff" padding="5px 0">
                        {FONT_SIZES.map((size, index) => (
                          <Block
                            onClick={() => {
                              handleFontSizeChange(size)
                              close()
                            }}
                            $style={{
                              height: "30px",
                              fontSize: "14px",
                              cursor: "pointer",
                              padding: "0 15px",
                              display: "flex",
                              alignItems: "center",
                              ":hover": {
                                background: "rgb(243,243,243)",
                              },
                            }}
                            key={index}
                          >
                            {size}
                          </Block>
                        ))}
                      </Block>
                    </Scrollbar>
                  )}
                >
                  <Block
                    $style={{
                      backgroundColor: "#f5f5f3",
                      borderRadius: "4px",
                      padding: "0.5rem 1rem",
                      cursor: "pointer",
                      fontWeight: 500,
                      fontSize: "14px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <Block>{state.fontSize}</Block>
                    <ChevronDown size={20} color="#6a0dad" />
                  </Block>
                </StatefulPopover>

                {/* Color Picker Dropdown */}
                <StatefulPopover
                  placement={PLACEMENT.bottomLeft}
                  content={
                    <Block $style={{ padding: "1rem", backgroundColor: "#ffffff" }}>
                      <HexColorPicker
                        color={state.color}
                        onChange={handleColorChange}
                      />
                    </Block>
                  }
                >
                  <Block
                    $style={{
                      backgroundColor: "#f5f5f3",
                      borderRadius: "4px",
                      padding: "0.5rem 1rem",
                      cursor: "pointer",
                      fontWeight: 500,
                      fontSize: "14px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <Block
                      $style={{
                        width: "20px",
                        height: "20px",
                        backgroundColor: state.color,
                        borderRadius: "4px",
                      }}
                    />
                    <ChevronDown size={20} color="#6a0dad" />
                  </Block>
                </StatefulPopover>
              </Block>

              {/* Bold & Italic row */}
              <Block $style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem", marginBottom: "1.5rem" }}>
                <Block
                  onClick={makeBold}
                  $style={{
                    backgroundColor: state.bold ? "#e2e2df" : "#f5f5f3",
                    borderRadius: "8px",
                    height: "44px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    fontWeight: "bold",
                    fontSize: "18px",
                    color: state.bold ? "#000000" : "#757575",
                    ":hover": {
                      backgroundColor: "#e8e8e5",
                    },
                  }}
                >
                  B
                </Block>
                <Block
                  onClick={makeItalic}
                  $style={{
                    backgroundColor: state.italic ? "#e2e2df" : "#f5f5f3",
                    borderRadius: "8px",
                    height: "44px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    fontStyle: "italic",
                    fontFamily: "serif",
                    fontSize: "18px",
                    color: state.italic ? "#000000" : "#757575",
                    ":hover": {
                      backgroundColor: "#e8e8e5",
                    },
                  }}
                >
                  i
                </Block>
              </Block>

              {/* Text alignment */}
              <Block $style={{ fontSize: "14px", color: "#757575", padding: "0.25rem 0", marginBottom: "0.25rem" }}>
                Text alignment
              </Block>
              <Block $style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "0.5rem", marginBottom: "1.5rem" }}>
                {[
                  { key: "left", Icon: TextAlignLeft },
                  { key: "center", Icon: TextAlignCenter },
                  { key: "right", Icon: TextAlignRight },
                  { key: "justify", Icon: TextAlignJustify },
                ].map(({ key, Icon }) => {
                  const isSelected = state.textAlign === key
                  return (
                    <Block
                      key={key}
                      onClick={() => handleAlignChange(key)}
                      $style={{
                        backgroundColor: isSelected ? "#e2e2df" : "#f5f5f3",
                        borderRadius: "8px",
                        height: "44px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: "pointer",
                        color: isSelected ? "#000000" : "#757575",
                        ":hover": {
                          backgroundColor: "#e8e8e5",
                        },
                      }}
                    >
                      <Icon size={20} />
                    </Block>
                  )
                })}
              </Block>

              {/* Text box effect */}
              <Block $style={{ fontSize: "14px", color: "#757575", padding: "0.25rem 0", marginBottom: "0.25rem" }}>
                Text box effect
              </Block>
              <Block $style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem" }}>
                <Block
                  onClick={() => setActiveSubMenu("TextFill")}
                  $style={{
                    backgroundColor: "#f5f5f3",
                    borderRadius: "8px",
                    height: "64px",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    color: "#757575",
                    gap: "4px",
                    ":hover": {
                      backgroundColor: "#e8e8e5",
                    },
                  }}
                >
                  <PaintBucketIcon size={20} />
                  <Block $style={{ fontSize: "12px", fontWeight: 600 }}>Fills</Block>
                </Block>
                <Block
                  onClick={() => setActiveSubMenu("TextEffects")}
                  $style={{
                    backgroundColor: "#f5f5f3",
                    borderRadius: "8px",
                    height: "64px",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    color: "#757575",
                    gap: "4px",
                    ":hover": {
                      backgroundColor: "#e8e8e5",
                    },
                  }}
                >
                  <BorderIcon size={20} />
                  <Block $style={{ fontSize: "12px", fontWeight: 600 }}>Border</Block>
                </Block>
              </Block>
            </Block>
          )}
        </Block>
      </Scrollable>
    </Block>
  )
}

export default Text
