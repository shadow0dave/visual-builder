import { useState, useRef } from 'react';
import { useBuilderStore, type StyleProperties } from '../../store/builderStore';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Textarea } from '../ui/textarea';
import { Button } from '../ui/button';
import { Upload } from 'lucide-react';

export function StylePanel() {
  const selectedElementId = useBuilderStore(state => state.selectedElementId);
  const elements = useBuilderStore(state => state.elements);
  const updateElementStyles = useBuilderStore(state => state.updateElementStyles);
  const updateElement = useBuilderStore(state => state.updateElement);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const findElement = (elements: any[], id: string): any => {
    for (const el of elements) {
      if (el.id === id) return el;
      const found = findElement(el.children, id);
      if (found) return found;
    }
    return null;
  };

  const selectedElement = selectedElementId ? findElement(elements, selectedElementId) : null;

  if (!selectedElement) {
    return (
      <div className="h-full bg-[#1e1e1e] flex items-center justify-center p-8">
        <div className="text-center">
          <div className="text-4xl mb-3">🎨</div>
          <p className="text-[#a0a0a0] text-sm">
            Select an element to edit its styles
          </p>
        </div>
      </div>
    );
  }

  const handleStyleChange = (property: keyof StyleProperties, value: string) => {
    updateElementStyles(selectedElementId!, { [property]: value });
  };

  const handleContentChange = (value: string) => {
    updateElement(selectedElementId!, { content: value });
  };

  const handleAttributeChange = (key: string, value: string) => {
    updateElement(selectedElementId!, {
      attributes: { ...selectedElement.attributes, [key]: value }
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        handleAttributeChange('src', dataUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="h-full bg-[#1e1e1e] overflow-y-auto">
      <div className="p-4 border-b border-[#2d2d2d]">
        <h2 className="text-sm font-semibold text-[#f0f0f0] uppercase tracking-wide">Properties</h2>
        <p className="text-xs text-[#a0a0a0] mt-1 capitalize">
          {selectedElement.type}
        </p>
      </div>

      <Tabs defaultValue="content" className="w-full">
        <TabsList className="w-full justify-start rounded-none border-b border-[#2d2d2d] h-auto p-0 bg-transparent">
          <TabsTrigger 
            value="content" 
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-[#146ef5] data-[state=active]:bg-transparent !text-[#a0a0a0] data-[state=active]:!text-[#f0f0f0] hover:!text-[#d0d0d0]"
          >
            Content
          </TabsTrigger>
          <TabsTrigger 
            value="layout" 
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-[#146ef5] data-[state=active]:bg-transparent !text-[#a0a0a0] data-[state=active]:!text-[#f0f0f0] hover:!text-[#d0d0d0]"
          >
            Layout
          </TabsTrigger>
          <TabsTrigger 
            value="spacing" 
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-[#146ef5] data-[state=active]:bg-transparent !text-[#a0a0a0] data-[state=active]:!text-[#f0f0f0] hover:!text-[#d0d0d0]"
          >
            Spacing
          </TabsTrigger>
          <TabsTrigger 
            value="style" 
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-[#146ef5] data-[state=active]:bg-transparent !text-[#a0a0a0] data-[state=active]:!text-[#f0f0f0] hover:!text-[#d0d0d0]"
          >
            Style
          </TabsTrigger>
        </TabsList>

        <TabsContent value="content" className="p-4 space-y-4">
          {(selectedElement.type === 'text' || selectedElement.type === 'heading' || selectedElement.type === 'button') && (
            <div className="space-y-2">
              <Label htmlFor="content" className="!text-[#d0d0d0] text-xs font-medium">Text Content</Label>
              <Textarea
                id="content"
                value={selectedElement.content || ''}
                onChange={(e) => handleContentChange(e.target.value)}
                placeholder="Enter text..."
                rows={4}
                className="bg-[#252525] border-[#3d3d3d] !text-[#f0f0f0] placeholder:!text-[#808080] focus:border-[#146ef5] focus:ring-[#146ef5]"
              />
            </div>
          )}
          
          {selectedElement.type === 'image' && (
            <>
              <div className="space-y-2">
                <Label htmlFor="src" className="!text-[#d0d0d0] text-xs font-medium">Image URL</Label>
                <Input
                  id="src"
                  value={selectedElement.attributes?.src || ''}
                  onChange={(e) => handleAttributeChange('src', e.target.value)}
                  placeholder="https://..."
                  className="bg-[#252525] border-[#3d3d3d] !text-[#f0f0f0] placeholder:!text-[#808080] focus:border-[#146ef5] focus:ring-[#146ef5]"
                />
              </div>
              
              <div className="space-y-2">
                <Label className="!text-[#d0d0d0] text-xs font-medium">Or Upload Image</Label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <Button 
                  variant="outline" 
                  className="w-full bg-[#252525] border-[#3d3d3d] !text-[#f0f0f0] hover:bg-[#2d2d2d] hover:border-[#146ef5]"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Choose File
                </Button>
              </div>

              {selectedElement.attributes?.src && (
                <div className="space-y-2">
                  <Label className="!text-[#d0d0d0] text-xs font-medium">Preview</Label>
                  <div className="border border-[#3d3d3d] rounded-lg overflow-hidden bg-[#252525]">
                    <img 
                      src={selectedElement.attributes.src} 
                      alt="Preview" 
                      className="w-full h-auto"
                    />
                  </div>
                </div>
              )}
              
              <div className="space-y-2">
                <Label htmlFor="alt" className="!text-[#d0d0d0] text-xs font-medium">Alt Text</Label>
                <Input
                  id="alt"
                  value={selectedElement.attributes?.alt || ''}
                  onChange={(e) => handleAttributeChange('alt', e.target.value)}
                  placeholder="Image description"
                  className="bg-[#252525] border-[#3d3d3d] !text-[#f0f0f0] placeholder:!text-[#808080] focus:border-[#146ef5] focus:ring-[#146ef5]"
                />
              </div>
            </>
          )}
        </TabsContent>

        <TabsContent value="layout" className="p-4 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="display" className="!text-[#d0d0d0] text-xs font-medium">Display</Label>
            <select
              id="display"
              value={selectedElement.styles.display || 'block'}
              onChange={(e) => handleStyleChange('display', e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-[#3d3d3d] bg-[#252525] text-[#f0f0f0] focus:border-[#146ef5] focus:outline-none focus:ring-1 focus:ring-[#146ef5]"
            >
              <option value="block">Block</option>
              <option value="flex">Flex</option>
              <option value="inline-block">Inline Block</option>
              <option value="grid">Grid</option>
              <option value="none">None</option>
            </select>
          </div>

          {selectedElement.styles.display === 'flex' && (
            <>
              <div className="space-y-2">
                <Label htmlFor="flexDirection" className="!text-[#d0d0d0] text-xs font-medium">Flex Direction</Label>
                <select
                  id="flexDirection"
                  value={selectedElement.styles.flexDirection || 'row'}
                  onChange={(e) => handleStyleChange('flexDirection', e.target.value)}
                  className="w-full px-3 py-2 rounded-md border border-[#3d3d3d] bg-[#252525] text-[#f0f0f0] focus:border-[#146ef5] focus:outline-none focus:ring-1 focus:ring-[#146ef5]"
                >
                  <option value="row">Row</option>
                  <option value="column">Column</option>
                  <option value="row-reverse">Row Reverse</option>
                  <option value="column-reverse">Column Reverse</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="justifyContent" className="!text-[#d0d0d0] text-xs font-medium">Justify Content</Label>
                <select
                  id="justifyContent"
                  value={selectedElement.styles.justifyContent || 'flex-start'}
                  onChange={(e) => handleStyleChange('justifyContent', e.target.value)}
                  className="w-full px-3 py-2 rounded-md border border-[#3d3d3d] bg-[#252525] text-[#f0f0f0] focus:border-[#146ef5] focus:outline-none focus:ring-1 focus:ring-[#146ef5]"
                >
                  <option value="flex-start">Start</option>
                  <option value="center">Center</option>
                  <option value="flex-end">End</option>
                  <option value="space-between">Space Between</option>
                  <option value="space-around">Space Around</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="alignItems" className="!text-[#d0d0d0] text-xs font-medium">Align Items</Label>
                <select
                  id="alignItems"
                  value={selectedElement.styles.alignItems || 'stretch'}
                  onChange={(e) => handleStyleChange('alignItems', e.target.value)}
                  className="w-full px-3 py-2 rounded-md border border-[#3d3d3d] bg-[#252525] text-[#f0f0f0] focus:border-[#146ef5] focus:outline-none focus:ring-1 focus:ring-[#146ef5]"
                >
                  <option value="stretch">Stretch</option>
                  <option value="flex-start">Start</option>
                  <option value="center">Center</option>
                  <option value="flex-end">End</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="gap" className="!text-[#d0d0d0] text-xs font-medium">Gap</Label>
                <Input
                  id="gap"
                  value={selectedElement.styles.gap || ''}
                  onChange={(e) => handleStyleChange('gap', e.target.value)}
                  placeholder="10px"
                  className="bg-[#252525] border-[#3d3d3d] !text-[#f0f0f0] placeholder:!text-[#808080] focus:border-[#146ef5] focus:ring-[#146ef5]"
                />
              </div>
            </>
          )}

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-2">
              <Label htmlFor="width" className="!text-[#d0d0d0] text-xs font-medium">Width</Label>
              <Input
                id="width"
                value={selectedElement.styles.width || ''}
                onChange={(e) => handleStyleChange('width', e.target.value)}
                placeholder="auto"
                className="bg-[#252525] border-[#3d3d3d] !text-[#f0f0f0] placeholder:!text-[#808080] focus:border-[#146ef5] focus:ring-[#146ef5]"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="height" className="!text-[#d0d0d0] text-xs font-medium">Height</Label>
              <Input
                id="height"
                value={selectedElement.styles.height || ''}
                onChange={(e) => handleStyleChange('height', e.target.value)}
                placeholder="auto"
                className="bg-[#252525] border-[#3d3d3d] !text-[#f0f0f0] placeholder:!text-[#808080] focus:border-[#146ef5] focus:ring-[#146ef5]"
              />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="spacing" className="p-4 space-y-4">
          <div className="space-y-2">
            <Label className="!text-[#d0d0d0] text-xs font-medium">Padding</Label>
            <div className="grid grid-cols-2 gap-2">
              <Input
                value={selectedElement.styles.paddingTop || ''}
                onChange={(e) => handleStyleChange('paddingTop', e.target.value)}
                placeholder="Top"
                className="bg-[#252525] border-[#3d3d3d] !text-[#f0f0f0] placeholder:!text-[#808080] focus:border-[#146ef5] focus:ring-[#146ef5]"
              />
              <Input
                value={selectedElement.styles.paddingRight || ''}
                onChange={(e) => handleStyleChange('paddingRight', e.target.value)}
                placeholder="Right"
                className="bg-[#252525] border-[#3d3d3d] !text-[#f0f0f0] placeholder:!text-[#808080] focus:border-[#146ef5] focus:ring-[#146ef5]"
              />
              <Input
                value={selectedElement.styles.paddingBottom || ''}
                onChange={(e) => handleStyleChange('paddingBottom', e.target.value)}
                placeholder="Bottom"
                className="bg-[#252525] border-[#3d3d3d] !text-[#f0f0f0] placeholder:!text-[#808080] focus:border-[#146ef5] focus:ring-[#146ef5]"
              />
              <Input
                value={selectedElement.styles.paddingLeft || ''}
                onChange={(e) => handleStyleChange('paddingLeft', e.target.value)}
                placeholder="Left"
                className="bg-[#252525] border-[#3d3d3d] !text-[#f0f0f0] placeholder:!text-[#808080] focus:border-[#146ef5] focus:ring-[#146ef5]"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="!text-[#d0d0d0] text-xs font-medium">Margin</Label>
            <div className="grid grid-cols-2 gap-2">
              <Input
                value={selectedElement.styles.marginTop || ''}
                onChange={(e) => handleStyleChange('marginTop', e.target.value)}
                placeholder="Top"
                className="bg-[#252525] border-[#3d3d3d] !text-[#f0f0f0] placeholder:!text-[#808080] focus:border-[#146ef5] focus:ring-[#146ef5]"
              />
              <Input
                value={selectedElement.styles.marginRight || ''}
                onChange={(e) => handleStyleChange('marginRight', e.target.value)}
                placeholder="Right"
                className="bg-[#252525] border-[#3d3d3d] !text-[#f0f0f0] placeholder:!text-[#808080] focus:border-[#146ef5] focus:ring-[#146ef5]"
              />
              <Input
                value={selectedElement.styles.marginBottom || ''}
                onChange={(e) => handleStyleChange('marginBottom', e.target.value)}
                placeholder="Bottom"
                className="bg-[#252525] border-[#3d3d3d] !text-[#f0f0f0] placeholder:!text-[#808080] focus:border-[#146ef5] focus:ring-[#146ef5]"
              />
              <Input
                value={selectedElement.styles.marginLeft || ''}
                onChange={(e) => handleStyleChange('marginLeft', e.target.value)}
                placeholder="Left"
                className="bg-[#252525] border-[#3d3d3d] !text-[#f0f0f0] placeholder:!text-[#808080] focus:border-[#146ef5] focus:ring-[#146ef5]"
              />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="style" className="p-4 space-y-4">
          {(selectedElement.type === 'text' || selectedElement.type === 'heading' || selectedElement.type === 'button') && (
            <>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-2">
                  <Label htmlFor="fontSize" className="!text-[#d0d0d0] text-xs font-medium">Font Size</Label>
                  <Input
                    id="fontSize"
                    value={selectedElement.styles.fontSize || ''}
                    onChange={(e) => handleStyleChange('fontSize', e.target.value)}
                    placeholder="16px"
                    className="bg-[#252525] border-[#3d3d3d] !text-[#f0f0f0] placeholder:!text-[#808080] focus:border-[#146ef5] focus:ring-[#146ef5]"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="fontWeight" className="!text-[#d0d0d0] text-xs font-medium">Font Weight</Label>
                  <select
                    id="fontWeight"
                    value={selectedElement.styles.fontWeight || '400'}
                    onChange={(e) => handleStyleChange('fontWeight', e.target.value)}
                    className="w-full px-3 py-2 rounded-md border border-[#3d3d3d] bg-[#252525] text-[#f0f0f0] focus:border-[#146ef5] focus:outline-none focus:ring-1 focus:ring-[#146ef5]"
                  >
                    <option value="300">Light</option>
                    <option value="400">Normal</option>
                    <option value="500">Medium</option>
                    <option value="600">Semibold</option>
                    <option value="700">Bold</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="color" className="!text-[#d0d0d0] text-xs font-medium">Text Color</Label>
                <div className="flex gap-2">
                  <Input
                    id="color"
                    type="color"
                    value={selectedElement.styles.color || '#000000'}
                    onChange={(e) => handleStyleChange('color', e.target.value)}
                    className="w-20"
                  />
                  <Input
                    value={selectedElement.styles.color || ''}
                    onChange={(e) => handleStyleChange('color', e.target.value)}
                    placeholder="#000000"
                    className="flex-1 bg-[#252525] border-[#3d3d3d] !text-[#f0f0f0] placeholder:!text-[#808080] focus:border-[#146ef5] focus:ring-[#146ef5]"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="textAlign" className="!text-[#d0d0d0] text-xs font-medium">Text Align</Label>
                <select
                  id="textAlign"
                  value={selectedElement.styles.textAlign || 'left'}
                  onChange={(e) => handleStyleChange('textAlign', e.target.value)}
                  className="w-full px-3 py-2 rounded-md border border-[#3d3d3d] bg-[#252525] text-[#f0f0f0] focus:border-[#146ef5] focus:outline-none focus:ring-1 focus:ring-[#146ef5]"
                >
                  <option value="left">Left</option>
                  <option value="center">Center</option>
                  <option value="right">Right</option>
                  <option value="justify">Justify</option>
                </select>
              </div>
            </>
          )}

          <div className="space-y-2">
            <Label htmlFor="backgroundColor" className="!text-[#d0d0d0] text-xs font-medium">Background Color</Label>
            <div className="flex gap-2">
              <Input
                id="backgroundColor"
                type="color"
                value={selectedElement.styles.backgroundColor || '#ffffff'}
                onChange={(e) => handleStyleChange('backgroundColor', e.target.value)}
                className="w-20"
              />
              <Input
                value={selectedElement.styles.backgroundColor || ''}
                onChange={(e) => handleStyleChange('backgroundColor', e.target.value)}
                placeholder="#ffffff"
                className="flex-1 bg-[#252525] border-[#3d3d3d] !text-[#f0f0f0] placeholder:!text-[#808080] focus:border-[#146ef5] focus:ring-[#146ef5]"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="borderRadius" className="!text-[#d0d0d0] text-xs font-medium">Border Radius</Label>
            <Input
              id="borderRadius"
              value={selectedElement.styles.borderRadius || ''}
              onChange={(e) => handleStyleChange('borderRadius', e.target.value)}
              placeholder="0px"
              className="bg-[#252525] border-[#3d3d3d] !text-[#f0f0f0] placeholder:!text-[#808080] focus:border-[#146ef5] focus:ring-[#146ef5]"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="border" className="!text-[#d0d0d0] text-xs font-medium">Border</Label>
            <Input
              id="border"
              value={selectedElement.styles.border || ''}
              onChange={(e) => handleStyleChange('border', e.target.value)}
              placeholder="1px solid #000"
              className="bg-[#252525] border-[#3d3d3d] !text-[#f0f0f0] placeholder:!text-[#808080] focus:border-[#146ef5] focus:ring-[#146ef5]"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="boxShadow" className="!text-[#d0d0d0] text-xs font-medium">Box Shadow</Label>
            <Input
              id="boxShadow"
              value={selectedElement.styles.boxShadow || ''}
              onChange={(e) => handleStyleChange('boxShadow', e.target.value)}
              placeholder="0 2px 4px rgba(0,0,0,0.1)"
              className="bg-[#252525] border-[#3d3d3d] !text-[#f0f0f0] placeholder:!text-[#808080] focus:border-[#146ef5] focus:ring-[#146ef5]"
            />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
