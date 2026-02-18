# Complete Styling Guide - Saleslife Project

This document outlines all styling conventions, colors, and UI patterns used throughout the Saleslife project for consistent implementation across all features.

---

## 1. DESIGN SYSTEM FRAMEWORK

### Framework Stack
- **Primary**: Tailwind CSS (w/ Shadcn/ui components)
- **CSS Preprocessor**: PostCSS
- **Component Library**: Shadcn/ui (Radix UI primitives)
- **Dark Mode**: Class-based darkMode support

### Configuration Files
- `tailwind.config.ts` - Tailwind configuration
- `src/index.css` - Global CSS with theme variables
- `src/App.css` - App-level styles
- `postcss.config.js` - PostCSS configuration

---

## 2. COLOR SYSTEM

### CSS Variables (HSL Format)

#### Light Theme (`:root`)
```css
--background: 0 0% 100%;              /* White */
--foreground: 240 10% 3.9%;           /* Very Dark Blue */
--card: 0 0% 100%;                    /* White */
--card-foreground: 240 10% 3.9%;      /* Very Dark Blue */
--popover: 0 0% 100%;                 /* White */
--popover-foreground: 240 10% 3.9%;   /* Very Dark Blue */
--primary: 240 5.9% 10%;              /* Dark Blue */
--primary-foreground: 0 0% 98%;       /* Off-white */
--secondary: 240 4.8% 95.9%;          /* Light Gray */
--secondary-foreground: 240 5.9% 10%; /* Dark Blue */
--muted: 240 4.8% 95.9%;              /* Light Gray */
--muted-foreground: 240 3.8% 46.1%;   /* Medium Gray */
--accent: 240 4.8% 95.9%;             /* Light Gray */
--accent-foreground: 240 5.9% 10%;    /* Dark Blue */
--destructive: 0 84.2% 60.2%;         /* Red */
--destructive-foreground: 0 0% 98%;   /* Off-white */
--border: 240 5.9% 90%;               /* Light Gray */
--input: 240 5.9% 90%;                /* Light Gray */
--ring: 240 5.9% 10%;                 /* Dark Blue */
--radius: 0.5rem;                     /* 8px border radius */
```

#### Dark Theme (`.dark`)
```css
--background: 0 0% 12%;               /* Very Dark Gray */
--foreground: 0 0% 95%;               /* Off-white */
--card: 0 0% 16%;                     /* Dark Gray */
--card-foreground: 0 0% 95%;          /* Off-white */
--popover: 0 0% 18%;                  /* Dark Gray */
--popover-foreground: 0 0% 95%;       /* Off-white */
--primary: 240 78% 49%;               /* Bright Blue */
--primary-foreground: 0 0% 100%;      /* White */
--secondary: 240 3.7% 15.9%;          /* Very Dark Gray */
--secondary-foreground: 0 0% 98%;     /* Off-white */
--muted: 240 3.7% 20%;                /* Dark Gray */
--muted-foreground: 240 5% 74.9%;     /* Light Gray */
--accent: 240 3.7% 15.9%;             /* Very Dark Gray */
--accent-foreground: 0 0% 98%;        /* Off-white */
--destructive: 0 62.8% 30.6%;         /* Dark Red */
--destructive-foreground: 0 0% 98%;   /* Off-white */
--border: 240 3.7% 25%;               /* Dark Gray */
--input: 240 3.7% 25%;                /* Dark Gray */
--ring: 240 4.9% 83.9%;               /* Light Gray */
```

### Teams Theme Colors

#### Light Theme (`:root`)
```
--teams-bg: #FFFFFF;                  /* White */
--teams-sidebar: #F5F5F5;             /* Light Gray */
--teams-header: #FFFFFF;              /* White */
--teams-hover: #F5F5F5;               /* Light Gray */
--teams-selected: #E1DFDD;            /* Medium Gray */
--teams-divider: #E1DFDD;             /* Medium Gray */
--teams-foreground: #242424;          /* Dark Gray */
--teams-icon-DEFAULT: #6264A7;        /* Purple/Blue */
--teams-icon-hover: #5558B6;          /* Darker Purple/Blue */
--teams-avatar: #6264A7;              /* Purple/Blue */
--teams-message: #F5F5F5;             /* Light Gray */
--teams-input: #F5F5F5;               /* Light Gray */
```

#### Dark Theme (`.dark`)
```
--teams-bg: #1F1F1F;                  /* Very Dark Gray */
--teams-sidebar: #1B1A1F;             /* Darker Gray */
--teams-header: #1F1F1F;              /* Very Dark Gray */
--teams-hover: #2D2C32;               /* Dark Gray */
--teams-selected: #444791;            /* Purple */
--teams-divider: #2D2C32;             /* Dark Gray */
--teams-foreground: #FFFFFF;          /* White */
--teams-icon-DEFAULT: #6264A7;        /* Purple/Blue */
--teams-icon-hover: #5558B6;          /* Darker Purple/Blue */
--teams-avatar: #6264A7;              /* Purple/Blue */
--teams-message: #292929;             /* Very Dark Gray */
--teams-input: #292929;               /* Very Dark Gray */
```

### Tailwind Color Tokens
```javascript
colors: {
  border: 'hsl(var(--border))',
  input: 'hsl(var(--input))',
  ring: 'hsl(var(--ring))',
  background: 'hsl(var(--background))',
  foreground: 'hsl(var(--foreground))',
  primary: {
    DEFAULT: 'hsl(var(--primary))',
    foreground: 'hsl(var(--primary-foreground))'
  },
  secondary: {
    DEFAULT: 'hsl(var(--secondary))',
    foreground: 'hsl(var(--secondary-foreground))'
  },
  destructive: {
    DEFAULT: 'hsl(var(--destructive))',
    foreground: 'hsl(var(--destructive-foreground))'
  },
  muted: {
    DEFAULT: 'hsl(var(--muted))',
    foreground: 'hsl(var(--muted-foreground))'
  },
  accent: {
    DEFAULT: 'hsl(var(--accent))',
    foreground: 'hsl(var(--accent-foreground))'
  },
  popover: {
    DEFAULT: 'hsl(var(--popover))',
    foreground: 'hsl(var(--popover-foreground))'
  },
  card: {
    DEFAULT: 'hsl(var(--card))',
    foreground: 'hsl(var(--card-foreground))'
  },
  teams: {
    DEFAULT: 'var(--teams-bg)',
    sidebar: 'var(--teams-sidebar)',
    header: 'var(--teams-header)',
    hover: 'var(--teams-hover)',
    selected: 'var(--teams-selected)',
    divider: 'var(--teams-divider)',
    foreground: 'var(--teams-foreground)',
    icon: {
      DEFAULT: 'var(--teams-icon-DEFAULT)',
      hover: 'var(--teams-icon-hover)'
    },
    avatar: 'var(--teams-avatar)',
    message: 'var(--teams-message)',
    input: 'var(--teams-input)',
  }
}
```

---

## 3. TYPOGRAPHY

### Font Sizing Classes
- `text-xs` - 12px (Override: 14px for headings)
- `text-sm` - 14px
- `text-base` - 16px
- `text-lg` - 18px
- `text-xl` - 20px
- `text-2xl` - 24px
- `text-3xl` - 30px
- `text-4xl` - 36px

### Font Weight Classes
- `font-normal` - 400
- `font-medium` - 500
- `font-semibold` - 600
- `font-bold` - 700

### Font Smoothing
```css
body {
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
```

---

## 4. BORDER RADIUS

### Radius System
```javascript
borderRadius: {
  lg: 'var(--radius)',        /* 0.5rem / 8px */
  md: 'calc(var(--radius) - 2px)',  /* 6px */
  sm: 'calc(var(--radius) - 4px)'   /* 4px */
}
```

### Common Usage
- `rounded-lg` - Full radius (8px)
- `rounded-md` - Medium radius (6px)
- `rounded-sm` - Small radius (4px)
- `rounded-full` - Circular (9999px)
- `rounded-xl` - Extra large (12px)

---

## 5. SPACING SYSTEM (Tailwind Default)

### Standard Spacing Scale
- `p-1` = 4px
- `p-2` = 8px
- `p-3` = 12px
- `p-4` = 16px
- `p-6` = 24px
- `p-8` = 32px
- `p-12` = 48px
- `gap-1` = 4px
- `gap-2` = 8px
- `gap-3` = 12px
- `gap-4` = 16px

---

## 6. ANIMATIONS

### Keyframe Animations
```javascript
keyframes: {
  'accordion-down': {
    from: { height: '0' },
    to: { height: 'var(--radix-accordion-content-height)' }
  },
  'accordion-up': {
    from: { height: 'var(--radix-accordion-content-height)' },
    to: { height: '0' }
  },
  'fade-in': {
    '0%': { opacity: '0' },
    '100%': { opacity: '1' }
  },
  'fade-out': {
    '0%': { opacity: '1' },
    '100%': { opacity: '0' }
  },
  'slide-in': {
    '0%': { transform: 'translateX(-10px)', opacity: '0' },
    '100%': { transform: 'translateX(0)', opacity: '1' }
  },
  'slide-out': {
    '0%': { transform: 'translateX(0)', opacity: '1' },
    '100%': { transform: 'translateX(-10px)', opacity: '0' }
  },
  'pulse-subtle': {
    '0%, 100%': { opacity: '1' },
    '50%': { opacity: '0.8' }
  },
  'ripple': {
    '0%': { width: '0px', height: '0px', opacity: '0.5' },
    '100%': { width: '500px', height: '500px', opacity: '0' }
  }
}
```

### Animation Classes
```javascript
animation: {
  'accordion-down': 'accordion-down 0.2s ease-out',
  'accordion-up': 'accordion-up 0.2s ease-out',
  'fade-in': 'fade-in 0.2s ease-out',
  'fade-out': 'fade-out 0.2s ease-out',
  'slide-in': 'slide-in 0.2s ease-out',
  'slide-out': 'slide-out 0.2s ease-out',
  'pulse-subtle': 'pulse-subtle 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
  'ripple': 'ripple 1s cubic-bezier(0, 0, 0.2, 1) forwards'
}
```

### Custom Animations
```css
.animate-rainbow {
  animation: rainbowCelebrate 0.8s ease-in-out;
}

@keyframes rainbowCelebrate {
  0% {
    filter: hue-rotate(0deg);
    transform: scale(1);
  }
  50% {
    filter: hue-rotate(180deg);
    transform: scale(1.3);
  }
  100% {
    filter: hue-rotate(360deg);
    transform: scale(1);
  }
}

.message-appear {
  animation: messageAppear 0.3s ease-out forwards;
}

@keyframes messageAppear {
  0% {
    opacity: 0;
    transform: translateY(10px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
}

.prompt-editor-animated-border {
  position: relative;
  border-radius: 1rem;
}

.prompt-editor-animated-border::before {
  content: "";
  position: absolute;
  inset: -2px;
  border-radius: inherit;
  opacity: 0;
  transition: opacity 200ms ease-in-out;
  background: conic-gradient(
    from 0deg,
    transparent 0deg,
    color-mix(in srgb, var(--teams-icon-hover) 55%, transparent) 90deg,
    transparent 180deg,
    color-mix(in srgb, var(--teams-icon-hover) 55%, transparent) 270deg,
    transparent 360deg
  );
  filter: blur(6px);
  pointer-events: none;
}

.prompt-editor-animated-border:focus-within::before {
  opacity: 1;
}

.prompt-editor-animated-border:focus-within {
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--teams-icon-hover) 70%, transparent);
  animation: promptEditorGlowPulse 4.5s ease-in-out infinite;
}

@keyframes promptEditorGlowPulse {
  0%, 100% {
    box-shadow:
      inset 0 0 0 1px color-mix(in srgb, var(--teams-icon-hover) 60%, transparent),
      0 0 10px color-mix(in srgb, var(--teams-icon-hover) 14%, transparent);
  }
  50% {
    box-shadow:
      inset 0 0 0 1px color-mix(in srgb, var(--teams-icon-hover) 85%, transparent),
      0 0 14px color-mix(in srgb, var(--teams-icon-hover) 20%, transparent);
  }
}
```

---

## 7. CUSTOM UTILITY CLASSES

### Scrollbar Styling
```css
/* Hide scrollbar across browsers */
.scrollbar-none {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.scrollbar-none::-webkit-scrollbar {
  width: 0px;
  height: 0px;
}

/* Custom scrollbar appearance */
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

::-webkit-scrollbar-track {
  background-color: transparent;
}

::-webkit-scrollbar-thumb {
  background-color: var(--teams-divider);
  border-radius: 9999px;
}

::-webkit-scrollbar-thumb:hover {
  background-color: var(--teams-hover);
}

.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.no-scrollbar::-webkit-scrollbar {
  display: none;
}
```

### Teams Theme Utilities
```css
.teams-transition {
  transition: all 200ms ease-in-out;
}

.teams-sidebar-icon {
  width: 1.5rem;
  height: 1.5rem;
  color: hsl(var(--muted-foreground));
}

.group:hover .teams-sidebar-icon {
  color: hsl(var(--foreground));
}

.teams-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 9999px;
  background-color: var(--teams-avatar);
  color: white;
  font-weight: 500;
}

.teams-message-bubble {
  padding: 0.75rem 1rem;
  border-radius: 0.375rem;
  background-color: var(--teams-message);
}
```

### Authentication Utilities
```css
.auth-input {
  background-color: hsl(var(--background));
  border-color: hsl(var(--input));
}

.auth-input:focus {
  outline: none;
  box-shadow: 0 0 0 2px hsl(var(--ring));
  box-shadow: 0 0 0 2px hsl(var(--background)) inset;
}

.auth-button {
  background-color: var(--teams-icon-DEFAULT);
  color: white;
}

.auth-button:hover {
  background-color: var(--teams-icon-hover);
}

.auth-link {
  color: var(--teams-icon-DEFAULT);
}

.auth-link:hover {
  color: var(--teams-icon-hover);
}
```

### Force Font Size Override
```css
.force-14px {
  font-size: 14px !important;
}

h1.text-xs,
h2.text-xs,
h3.text-xs {
  font-size: 14px !important;
}
```

---

## 8. SHADCN/UI COMPONENTS

### Available Components

#### Primitives
- `Button` - Interactive button with variants
- `Input` - Text input field
- `Textarea` - Multi-line text input
- `Label` - Form label
- `Checkbox` - Selection checkbox
- `Radio` - Radio button group
- `Switch` - Toggle switch
- `Badge` - Label/tag badge
- `Separator` - Visual divider

#### Layout
- `Card` - Container with CardHeader, CardFooter, CardTitle, CardDescription, CardContent
- `Accordion` - AccordionItem, AccordionTrigger, AccordionContent
- `Tabs` - TabsList, TabsTrigger, TabsContent
- `Sidebar` - Navigation sidebar
- `ResizablePanel` - ResizablePanelGroup, ResizableHandle

#### Overlays
- `Dialog` - Modal dialog
- `AlertDialog` - Alert dialog
- `Drawer` - Side drawer
- `Popover` - PopoverTrigger, PopoverContent
- `Tooltip` - TooltipTrigger, TooltipContent
- `HoverCard` - HoverCardTrigger, HoverCardContent
- `Sheet` - Bottom sheet drawer
- `ContextMenu` - Right-click context menu
- `DropdownMenu` - Dropdown menu

#### Forms & Selection
- `Select` - Select dropdown
- `Form` - Form wrapper with validation
- `Breadcrumb` - Navigation breadcrumb
- `Pagination` - Page navigation
- `Slider` - Range slider
- `DatePicker` - Calendar with date selection
- `InputOTP` - OTP input fields

#### Display
- `Avatar` - User avatar with fallback
- `Table` - Data table
- `Carousel` - Image carousel
- `Chart` - Recharts integration
- `Skeleton` - Loading skeleton
- `Progress` - Progress bar
- `PieChart` - Pie chart component
- `ScrollArea` - Scrollable container
- `AspectRatio` - Fixed aspect ratio container
- `Alert` - Alert message box

#### Navigation
- `NavigationMenu` - Main navigation menu
- `Command` - Command palette

#### Utilities
- `Toaster`/`Sonner` - Toast notifications
- `CardActions` - Card action utilities
- `ThemeToggle` - Dark mode toggle

---

## 9. COMPONENT STYLING PATTERNS

### Button Variations
```tsx
// Primary button
<Button className="bg-teams-icon-hover text-white">Action</Button>

// Secondary/Hover state
<Button className="bg-teams-hover">Secondary</Button>

// Icon button
<Button className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover">
  <Icon className="w-5 h-5" />
</Button>
```

### Card Styling
```tsx
// Standard card
<Card className="bg-card border border-border">
  <CardHeader>
    <CardTitle>Title</CardTitle>
  </CardHeader>
  <CardContent>Content</CardContent>
</Card>
```

### Input Styling
```tsx
// Teams-themed input
<Input 
  className="bg-teams-input border border-teams-divider rounded-md text-teams-foreground"
  placeholder="Placeholder..."
/>
```

### Sidebar/Panel
```tsx
// Teams sidebar
<div className="bg-teams border-r border-teams-divider flex flex-col transition-all duration-300 ease-in-out">
  {/* Content */}
</div>
```

### Dropdown Menu
```tsx
// Filter/dropdown container
<div className="p-3 bg-teams-hover rounded-md">
  <div className="flex items-center justify-between px-3 py-2 rounded-md text-sm bg-teams-icon-hover text-white">
    {/* Item */}
  </div>
</div>
```

---

## 10. RESPONSIVE DESIGN

### Breakpoints (Tailwind Default)
- `sm` - 640px
- `md` - 768px
- `lg` - 1024px
- `xl` - 1280px
- `2xl` - 1536px

### Container
```javascript
container: {
  center: true,
  padding: '2rem',
  screens: {
    '2xl': '1400px'
  }
}
```

### Common Responsive Patterns
```tsx
// Mobile-first approach
<div className="w-full md:w-[300px] flex-col md:flex-row">
  {/* Content */}
</div>

// Conditional display
<div className="block md:hidden">Mobile only</div>
<div className="hidden md:block">Desktop only</div>
```

---

## 11. TRANSITION & DURATION

### Transition Durations
- `duration-200` - 200ms (default for teams-transition)
- `duration-300` - 300ms (standard fade)
- `ease-in-out` - Standard easing
- `ease-out` - Animation exit easing

### Common Patterns
```tsx
<div className="transition-all duration-300 ease-in-out">
  {/* Animated content */}
</div>

<button className="teams-transition hover:bg-teams-hover-darker">
  {/* Interactive element */}
</button>
```

---

## 12. IMAGE STYLING RECOMMENDATIONS

### Standard Image Classes
```tsx
// Rounded image
<img className="rounded-lg" src="image.png" alt="alt" />

// Image with border
<img className="rounded-lg border border-teams-divider" src="image.png" alt="alt" />

// Responsive image
<img className="w-full h-auto object-cover rounded-lg" src="image.png" alt="alt" />
```

### Image Container
```tsx
// Image wrapper with aspect ratio
<div className="relative w-full rounded-lg overflow-hidden bg-teams-hover">
  <AspectRatio ratio={16/9}>
    <img src="image.png" alt="alt" className="w-full h-full object-cover" />
  </AspectRatio>
</div>

// Image with hover effect
<div className="relative overflow-hidden rounded-lg group">
  <img src="image.png" alt="alt" className="w-full h-full group-hover:opacity-80 transition-opacity duration-300" />
  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
    {/* Overlay content */}
  </div>
</div>
```

### Image Share/Display Components
```tsx
// For image shared UI:
<div className="relative rounded-xl overflow-hidden border border-border bg-card shadow-sm hover:shadow-md transition-shadow duration-300">
  <AspectRatio ratio={16/9}>
    <img 
      src={imageUrl} 
      alt="Shared image"
      className="w-full h-full object-cover" 
    />
  </AspectRatio>
  
  {/* Image metadata */}
  <div className="p-4 bg-card border-t border-border">
    <h3 className="text-sm font-semibold text-foreground">Image Title</h3>
    <p className="text-xs text-muted-foreground mt-1">Description</p>
  </div>
  
  {/* Action buttons */}
  <div className="absolute top-3 right-3 flex gap-2">
    <Button 
      size="sm" 
      variant="ghost" 
      className="bg-black/20 hover:bg-black/40 text-white rounded-md"
    >
      Download
    </Button>
  </div>
</div>
```

---

## 13. COMMON STYLING PATTERNS

### List Items
```tsx
<div className="space-y-2">
  <div className="px-3 py-2 rounded-md hover:bg-teams-hover transition-colors cursor-pointer">
    <p className="text-sm font-medium">Item</p>
  </div>
</div>
```

### Modal/Dialog
```tsx
<Dialog>
  <DialogContent className="bg-card border border-border rounded-lg">
    <DialogHeader>
      <DialogTitle>Title</DialogTitle>
    </DialogHeader>
    {/* Content */}
  </DialogContent>
</Dialog>
```

### Loading State
```tsx
<div className="flex items-center justify-center h-full">
  <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary" />
</div>
```

### Empty State
```tsx
<div className="flex flex-col items-center justify-center h-full gap-2">
  <Icon className="w-8 h-8 text-muted-foreground" />
  <p className="text-sm text-muted-foreground">No items</p>
</div>
```

---

## 14. BEST PRACTICES

1. **Use CSS Variables**: Always reference theme colors using `bg-teams`, `text-teams-foreground`, etc.
2. **Maintain Consistency**: Use standardized spacing, sizing, and colors
3. **Responsive Mobile-First**: Build for mobile with `md:`, `lg:` breakpoints for larger screens
4. **Transitions**: Use `teams-transition` class for smooth 200ms transitions
5. **Accessibility**: Ensure proper contrast ratios and ARIA labels
6. **Dark Mode**: All colors should work in both light and dark themes
7. **Border Radius**: Use `rounded-lg`, `rounded-md`, `rounded-sm` for consistency (8px, 6px, 4px)
8. **Shadows**: Use subtle shadows with `shadow-sm` for elevation
9. **Font Sizing**: Override text-xs to 14px for better readability
10. **Hover States**: Always provide visual feedback on interactive elements

---

## 15. QUICK REFERENCE: MOST COMMONLY USED CLASSES

```tsx
// Layout
"flex flex-col gap-4"
"grid grid-cols-3 gap-2"
"rounded-lg"
"p-4"
"w-full h-full"

// Colors
"bg-teams"
"text-teams-foreground"
"bg-teams-hover"
"border border-teams-divider"

// Typography
"text-sm font-semibold"
"text-xs text-muted-foreground"

// Interactive
"hover:bg-teams-hover"
"transition-all duration-300 ease-in-out"
"teams-transition"

// Utilities
"overflow-hidden"
"shadow-sm"
"rounded-md border border-border"

// States
"opacity-50 disabled:cursor-not-allowed"
"group:hover:text-white"
```

---

This styling guide should be used as the reference for all UI implementations, including the image shared feature. Maintain consistency across the application by adhering to these color palettes, spacing, and component patterns.
