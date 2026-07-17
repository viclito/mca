"use client"
import * as React from "react"
import { Box, Typography, Button, Chip, Divider } from "@mui/material"
import { Pencil, Trash2, Tag, GraduationCap, Calendar, Link as LinkIcon, BookOpen, Layers, FileText } from "lucide-react"

// Gradient palettes for the top accent bar — cycles based on index
const ACCENT_COLORS = [
  { bar: "linear-gradient(90deg, #667eea 0%, #764ba2 100%)", badge: "rgba(102,126,234,0.12)", badgeText: "#5b50d6" },
  { bar: "linear-gradient(90deg, #f093fb 0%, #f5576c 100%)", badge: "rgba(240,147,251,0.12)", badgeText: "#c026d3" },
  { bar: "linear-gradient(90deg, #4facfe 0%, #00f2fe 100%)", badge: "rgba(79,172,254,0.12)", badgeText: "#0284c7" },
  { bar: "linear-gradient(90deg, #43e97b 0%, #38f9d7 100%)", badge: "rgba(67,233,123,0.12)", badgeText: "#059669" },
  { bar: "linear-gradient(90deg, #fa709a 0%, #fee140 100%)", badge: "rgba(250,112,154,0.12)", badgeText: "#e11d48" },
  { bar: "linear-gradient(90deg, #a18cd1 0%, #fbc2eb 100%)", badge: "rgba(161,140,209,0.12)", badgeText: "#7c3aed" },
  { bar: "linear-gradient(90deg, #ffecd2 0%, #fcb69f 100%)", badge: "rgba(252,182,159,0.12)", badgeText: "#ea580c" },
  { bar: "linear-gradient(90deg, #a1c4fd 0%, #c2e9fb 100%)", badge: "rgba(161,196,253,0.12)", badgeText: "#2563eb" },
]

export interface MetaRow {
  icon?: React.ElementType
  label?: string
  value: string
}

export interface AdminItemCardProps {
  index?: number
  title: string
  badge?: string
  onEdit?: () => void
  onDelete?: () => void
  metaRows?: MetaRow[]
}

export function AdminItemCard({
  index = 0,
  title,
  badge,
  onEdit,
  onDelete,
  metaRows = [],
}: AdminItemCardProps) {
  const accent = ACCENT_COLORS[index % ACCENT_COLORS.length]

  return (
    <Box
      sx={{
        bgcolor: "background.paper",
        borderRadius: "16px",
        boxShadow: "0 2px 16px -2px rgba(0,0,0,0.07), 0 1px 4px rgba(0,0,0,0.04)",
        border: "1px solid rgba(226,232,240,0.8)",
        overflow: "hidden",
        transition: "box-shadow 0.2s ease, transform 0.2s ease",
        "&:hover": {
          boxShadow: "0 10px 32px -6px rgba(0,0,0,0.13)",
          transform: "translateY(-2px)",
        },
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Accent bar at top */}
      <Box sx={{ height: 4, background: accent.bar, flexShrink: 0 }} />

      {/* Main Content */}
      <Box sx={{ p: 2.5, pb: 2, flex: 1 }}>
        {/* Badge row */}
        {badge && (
          <Box sx={{ mb: 1.5 }}>
            <Chip
              label={badge}
              size="small"
              sx={{
                fontSize: "0.68rem",
                fontWeight: 700,
                bgcolor: accent.badge,
                color: accent.badgeText,
                borderRadius: "6px",
                height: 22,
                px: 0.5,
              }}
            />
          </Box>
        )}

        {/* Title */}
        <Typography
          variant="h6"
          sx={{
            fontWeight: 800,
            fontSize: "1rem",
            lineHeight: 1.35,
            color: "text.primary",
            mb: 2,
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {title}
        </Typography>

        {/* Edit / Delete buttons */}
        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
          {onEdit && (
            <Button
              onClick={onEdit}
              startIcon={<Pencil size={13} />}
              size="small"
              sx={{
                borderRadius: "8px",
                textTransform: "none",
                fontWeight: 600,
                fontSize: "0.78rem",
                bgcolor: "rgba(59,130,246,0.09)",
                color: "#2563eb",
                px: 1.5,
                py: 0.6,
                minWidth: 0,
                "&:hover": { bgcolor: "rgba(59,130,246,0.16)" },
                boxShadow: "none",
              }}
            >
              Edit
            </Button>
          )}
          {onDelete && (
            <Button
              onClick={onDelete}
              startIcon={<Trash2 size={13} />}
              size="small"
              sx={{
                borderRadius: "8px",
                textTransform: "none",
                fontWeight: 600,
                fontSize: "0.78rem",
                bgcolor: "rgba(239,68,68,0.09)",
                color: "#dc2626",
                px: 1.5,
                py: 0.6,
                minWidth: 0,
                "&:hover": { bgcolor: "rgba(239,68,68,0.16)" },
                boxShadow: "none",
              }}
            >
              Delete
            </Button>
          )}
        </Box>
      </Box>

      {/* Divider + Meta rows */}
      {metaRows.length > 0 && (
        <>
          <Divider sx={{ borderColor: "rgba(226,232,240,0.8)", mx: 2.5 }} />
          <Box sx={{ px: 2.5, py: 2, display: "flex", flexDirection: "column", gap: 1.2 }}>
            {metaRows.map((row, i) => {
              const RowIcon = row.icon || Tag
              return (
                <Box key={i} sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
                  <Box
                    sx={{
                      width: 26,
                      height: 26,
                      borderRadius: "50%",
                      bgcolor: accent.badge,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <RowIcon size={13} color={accent.badgeText} />
                  </Box>
                  <Typography
                    variant="caption"
                    sx={{ color: "text.secondary", fontSize: "0.73rem", lineHeight: 1.3 }}
                  >
                    {row.label ? <strong style={{ color: "#374151", marginRight: 4 }}>{row.label}:</strong> : null}
                    {row.value}
                  </Typography>
                </Box>
              )
            })}
          </Box>
        </>
      )}
    </Box>
  )
}
