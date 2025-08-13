# Contentful JSON Editor UI Extension Design

## Overview

This document outlines the design for a user-friendly JSON editor UI extension for Contentful that allows non-technical content creators to build and manage sophisticated question items for a digital question bank, all within a single JSON field—eliminating the need for multiple referenced content models and reducing record usage.

## Key Features & Requirements

- **Form-driven interface**: Never expose raw JSON to users
- **Dynamic content management**: Add, modify, and delete nested data structures easily
- **Multi-format support**: Multiple choice, fill-in-the-blank, categorization, drag-and-drop
- **Drag-and-drop reordering**: For multiple choice options
- **Asset integration**: Built-in selectors for images and media
- **Rich text editing**: For descriptive content fields
- **Real-time validation**: Live feedback with actionable messages
- **Preview functionality**: See how questions appear to end users
- **Single JSON storage**: All data consolidated in one Contentful field

## Target JSON Structure

```json
{
  "title": "Example Question",
  "stimulus": {
    "title": "Stimulus Heading",
    "text": "Descriptive text for the stimulus.",
    "image": "asset-link-or-id",
    "imageLongDescription": "Accessibility description"
  },
  "interaction": {
    "type": "multipleChoice",
    "title": "Interaction Heading",
    "prompt": "Select the correct answer.",
    "options": [
      {
        "title": "Option A",
        "answer": "Text for option A",
        "media": "asset-link-or-id",
        "correct": false,
        "fixed": false
      },
      {
        "title": "Option B",
        "answer": "Text for option B",
        "media": "asset-link-or-id",
        "correct": true,
        "fixed": false
      }
    ],
    "scoringTemplate": "default"
  },
  "rubric": {
    "criteria": "Scoring rubric details"
  }
}
```

## UI/UX Design Concept

### Main Interface Layout

The editor uses a **wizard-style, progressive disclosure approach** with these main sections:

1. **Header Bar** - Question type selector and save/preview controls
2. **Content Panels** - Expandable sections for each major component
3. **Side Panel** - Preview and validation feedback
4. **Footer** - Action buttons and status indicators

### Core Components

#### 1. Question Type Selector

```
┌─────────────────────────────────────────────┐
│ Question Type: [Multiple Choice ▼]          │
│ ○ Multiple Choice  ○ Fill-in-Blank          │
│ ○ Categorization   ○ Drag & Drop            │
└─────────────────────────────────────────────┘
```

**Behavior**: Dynamically shows/hides relevant sections based on selection. Uses conditional rendering to prevent overwhelming users.

#### 2. Progressive Content Sections

##### A. Basic Information Panel

```
┌─── Basic Information ──────────────────────┐
│ Question Title: [________________]          │
│ ✓ Valid title entered                      │
└────────────────────────────────────────────┘
```

##### B. Stimulus Panel (Collapsible)

```
┌─── Stimulus Content ─────────────────[−]───┐
│ □ Add stimulus content                      │
│                                            │
│ Stimulus Title: [________________]          │
│ Text Content: [Rich Text Editor]            │
│ Image: [📁 Select Asset] [preview thumbnail]│
│ Alt Text: [________________________]       │
└────────────────────────────────────────────┘
```

##### C. Dynamic Interaction Panel

**For Multiple Choice:**

```
┌─── Question Options ─────────────────[−]───┐
│ Prompt: [What is the correct answer?]      │
│                                            │
│ ┌─ Option 1 ──────────────────[≡][×]──┐   │
│ │ Text: [First option]                  │   │
│ │ □ Correct Answer  □ Fixed Position    │   │
│ │ Media: [📁 Select] [thumbnail]        │   │
│ └───────────────────────────────────────┘   │
│                                            │
│ ┌─ Option 2 ──────────────────[≡][×]──┐   │
│ │ Text: [Second option]                 │   │
│ │ ☑ Correct Answer  □ Fixed Position    │   │
│ └───────────────────────────────────────┘   │
│                                            │
│ [+ Add Another Option]                     │
└────────────────────────────────────────────┘
```

##### D. Scoring & Rubric Panel

```
┌─── Scoring Configuration ────────────[−]───┐
│ Scoring Template: [Default ▼]              │
│ □ Add custom rubric                        │
│                                            │
│ Rubric Criteria: [Rich Text Editor]        │
└────────────────────────────────────────────┘
```

## User Flow Design

### Primary Workflow

1. **Select Question Type** → Interface adapts dynamically
2. **Fill Basic Info** → Real-time validation feedback
3. **Add Stimulus** (optional) → Rich content creation
4. **Configure Interaction** → Type-specific forms
5. **Set Scoring** → Template selection + custom rubric
6. **Preview & Save** → Final review before submission

### Interaction Patterns

#### Drag & Drop Reordering

- Visual handles (≡) on each option
- Smooth animations during reorder
- Live preview updates

#### Asset Integration

- Native Contentful asset picker
- Inline thumbnails with replace/remove options
- Drag-and-drop support for quick uploads

#### Progressive Disclosure

- Collapsible sections with clear expand/collapse indicators
- "Add optional content" checkboxes to reveal additional fields
- Smart defaults to minimize initial complexity

## Validation & Feedback System

### Real-time Validation

```
┌─── Validation Status ──────────────────────┐
│ ✓ Question title complete                  │
│ ⚠ At least 2 options required             │
│ ✗ No correct answer selected               │
│                                            │
│ [Fix Issues Automatically]                 │
└────────────────────────────────────────────┘
```

### Smart Validation Rules

- **Multiple Choice**: Minimum 2 options, exactly 1 correct answer
- **Text Fields**: Character limits with live counters
- **Assets**: File type and size validation
- **Required Fields**: Clear visual indicators

## Preview System

### Live Preview Panel

```
┌─── Student View Preview ───────────────────┐
│                                            │
│ [Rendered question as student would see]   │
│                                            │
│ Stimulus: Sample text with image           │
│ Question: What is the correct answer?      │
│ ○ Option A                                │
│ ● Option B (selected)                     │
│ ○ Option C                                │
│                                            │
│ [Submit Answer] [Reset]                    │
└────────────────────────────────────────────┘
```

## Technical Implementation Strategy

### Component Architecture

```
QuestionEditor
├── QuestionTypeSelector
├── BasicInfoPanel
├── StimulusPanel
│   ├── RichTextEditor
│   └── AssetPicker
├── InteractionPanel
│   ├── MultipleChoiceForm
│   ├── FillInBlankForm
│   ├── CategorizationForm
│   └── DragDropForm
├── ScoringPanel
├── ValidationSidebar
└── PreviewPanel
```

### State Management

- Use React Context or Vuex for centralized state
- Implement auto-save functionality
- Maintain undo/redo stack for complex operations

### Data Transformation

- Form data ↔ JSON conversion layer
- Schema validation against target JSON structure
- Migration helpers for different question types

## Accessibility & UX Enhancements

1. **Keyboard Navigation**: Full keyboard support for all interactions
2. **Screen Reader Support**: Proper ARIA labels and descriptions
3. **Visual Hierarchy**: Clear typography and spacing
4. **Color Coding**: Status indicators with text alternatives
5. **Help System**: Contextual tooltips and inline guidance
6. **Error Recovery**: Graceful handling of data loss/corruption

## Mobile Responsiveness

- Collapsible sidebar for mobile
- Touch-friendly drag handles
- Optimized asset picker for mobile uploads
- Swipe gestures for panel navigation

## Design Principles

This design prioritizes:

- **Progressive disclosure**: Show complexity only when needed
- **Contextual guidance**: Help users understand what to do next
- **Visual feedback**: Clear indicators of system state and user actions
- **Familiar patterns**: Use common UI conventions to reduce learning curve
- **Error prevention**: Validate and guide users before problems occur

The goal is to make complex JSON editing feel as simple as filling out a familiar form, while maintaining the power and flexibility needed for sophisticated question authoring.

## Implementation Notes

### Framework Considerations

- **React** with TypeScript for type safety
- **Contentful App SDK** for seamless integration
- **React Hook Form** for form state management
- **React DnD** for drag-and-drop functionality
- **Monaco Editor** for rich text editing (if needed)

### Performance Optimizations

- Lazy load question type components
- Debounce validation and auto-save operations
- Optimize re-renders with React.memo and useMemo
- Virtual scrolling for large option lists

### Testing Strategy

- Unit tests for form validation logic
- Integration tests for Contentful SDK interactions
- E2E tests for complete user workflows
- Accessibility testing with screen readers
