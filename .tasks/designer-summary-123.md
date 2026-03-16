# AgentCard Image Size Update

## Summary of Changes

Updated `/opt/oc-setup/frontend/src/components/AgentCard.css` to significantly increase the agent image size.

### What Was Changed

1. **Image Size**: Increased from `48x48px` to `150x150px` (more than 3x larger)

2. **Border Radius**: Increased from `8px` to `16px` to proportionally match the larger image

3. **Container Spacing**: Updated margins to accommodate the larger image:
   - `margin-top`: `1rem` → `1.5rem`
   - `margin-bottom`: `0.5rem` → `0.75rem`

### Key Properties Preserved

- **`object-fit: cover`** - Maintains aspect ratio while filling the container
- **Flexbox centering** - Image stays centered via `justify-content: center` on the container
- **Background color** - Fallback background maintained

### Visual Result

The images now occupy roughly half the card width (150px of 280-320px), creating a much more prominent and visually appealing presence in the AgentCard. The increased border-radius (16px) provides a modern, softer look that complements the larger imagery.

### Files Modified

- `/opt/oc-setup/frontend/src/components/AgentCard.css`
