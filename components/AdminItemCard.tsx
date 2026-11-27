"use client"
import * as React from "react"
import { Box, Typography, Button, Chip, Divider } from "@mui/material"
import { Pencil, Trash2, Tag } from "lucide-react"

const CARD_THEME = {
  border: "rgba(226, 234, 230, 0.8)",
  shadow: "0px 8px 30px rgba(26, 178, 147, 0.04), 0px 4px 10px rgba(0, 0, 0, 0.02)",
  hoverShadow: "0px 12px 32px rgba(26, 178, 147, 0.08), 0px 4px 12px rgba(0, 0, 0, 0.04)",
  badgeBg: "rgba(26, 178, 147, 0.1)",
  badgeText: "#15987d",
  iconBg: "#f3f8f6",
  iconColor: "#1ab293",
}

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
  title,
  badge,
  onEdit,
  onDelete,
  metaRows = [],
}: AdminItemCardProps) {
  return (
    <Box
      sx={{
        bgcolor: "background.paper",
        borderRadius: "16px",
        boxShadow: CARD_THEME.shadow,
        border: `1px solid ${CARD_THEME.border}`,
        overflow: "hidden",
        transition: "box-shadow 0.2s ease, transform 0.2s ease, border-color 0.2s ease",
        "&:hover": {
          boxShadow: CARD_THEME.hoverShadow,
          borderColor: "rgba(26, 178, 147, 0.3)",
          transform: "translateY(-2px)",
        },
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Main Content */}
      <Box sx={{ p: 2.5, pb: 2, flex: 1 }}>
        {/* Badge row */}
        {badge && (
          <Box sx={{ mb: 1.5 }}>
            <Chip
              label={badge}
              size="small"
              sx={{
                fontSize: "0.7rem",
                fontWeight: 700,
                bgcolor: CARD_THEME.badgeBg,
                color: CARD_THEME.badgeText,
                borderRadius: "8px",
                height: 24,
                px: 0.5,
              }}
            />
          </Box>
        )}

        {/* Title */}
        <Typography
          variant="h6"
          sx={{
            fontWeight: 700,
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
                borderRadius: "10px",
                textTransform: "none",
                fontWeight: 600,
                fontSize: "0.78rem",
                bgcolor: "rgba(26, 178, 147, 0.08)",
                color: "#15987d",
                px: 1.5,
                py: 0.6,
                minWidth: 0,
                "&:hover": { bgcolor: "rgba(26, 178, 147, 0.16)", transform: "none" },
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
                borderRadius: "10px",
                textTransform: "none",
                fontWeight: 600,
                fontSize: "0.78rem",
                bgcolor: "rgba(239, 68, 68, 0.08)",
                color: "#dc2626",
                px: 1.5,
                py: 0.6,
                minWidth: 0,
                "&:hover": { bgcolor: "rgba(239, 68, 68, 0.15)", transform: "none" },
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
          <Divider sx={{ borderColor: CARD_THEME.border, mx: 2.5 }} />
          <Box sx={{ px: 2.5, py: 2, display: "flex", flexDirection: "column", gap: 1.2 }}>
            {metaRows.map((row, i) => {
              const RowIcon = row.icon || Tag
              return (
                <Box key={i} sx={{ display: "flex", alignItems: "center", gap: 1.2, minWidth: 0 }}>
                  <Box
                    sx={{
                      width: 26,
                      height: 26,
                      borderRadius: "8px",
                      bgcolor: CARD_THEME.iconBg,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <RowIcon size={13} color={CARD_THEME.iconColor} />
                  </Box>
                  <Typography
                    variant="caption"
                    sx={{ color: "text.secondary", fontSize: "0.75rem", lineHeight: 1.35, minWidth: 0, overflowWrap: "anywhere", wordBreak: "break-word" }}
                  >
                    {row.label ? <strong style={{ color: "#1c2421", marginRight: 4 }}>{row.label}:</strong> : null}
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
