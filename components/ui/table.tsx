"use client"
import * as React from "react"
import {
  Table as MuiTable,
  TableBody as MuiTableBody,
  TableCell as MuiTableCell,
  TableContainer as MuiTableContainer,
  TableFooter as MuiTableFooter,
  TableHead as MuiTableHead,
  TableRow as MuiTableRow,
  Paper
} from "@mui/material"

type TableProps = React.HTMLAttributes<HTMLTableElement>
type SectionProps = React.HTMLAttributes<HTMLTableSectionElement>
type RowProps = React.HTMLAttributes<HTMLTableRowElement>
type HeadCellProps = React.ThHTMLAttributes<HTMLTableCellElement>
type DataCellProps = React.TdHTMLAttributes<HTMLTableCellElement>
type CaptionProps = React.HTMLAttributes<HTMLTableCaptionElement>

const Table = React.forwardRef<HTMLDivElement, TableProps>(
  ({ className, ...props }, ref) => (
    <MuiTableContainer component={Paper} elevation={0} ref={ref} sx={{ border: "1px solid #e2eae6", borderRadius: "16px", overflow: "hidden", boxShadow: "0px 8px 30px rgba(26, 178, 147, 0.02)" }}>
      <MuiTable className={className} {...(props as React.HTMLAttributes<HTMLTableElement>)} />
    </MuiTableContainer>
  )
)
Table.displayName = "Table"

const TableHeader = React.forwardRef<HTMLTableSectionElement, SectionProps>(
  ({ className, ...props }, ref) => (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <MuiTableHead ref={ref as React.Ref<any>} className={className} {...(props as React.HTMLAttributes<HTMLTableSectionElement>)} />
  )
)
TableHeader.displayName = "TableHeader"

const TableBody = React.forwardRef<HTMLTableSectionElement, SectionProps>(
  ({ className, ...props }, ref) => (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <MuiTableBody ref={ref as React.Ref<any>} className={className} {...(props as React.HTMLAttributes<HTMLTableSectionElement>)} />
  )
)
TableBody.displayName = "TableBody"

const TableFooter = React.forwardRef<HTMLTableSectionElement, SectionProps>(
  ({ className, ...props }, ref) => (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <MuiTableFooter ref={ref as React.Ref<any>} className={className} {...(props as React.HTMLAttributes<HTMLTableSectionElement>)} />
  )
)
TableFooter.displayName = "TableFooter"

const TableRow = React.forwardRef<HTMLTableRowElement, RowProps>(
  ({ className, ...props }, ref) => (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <MuiTableRow ref={ref as React.Ref<any>} className={className} {...(props as React.HTMLAttributes<HTMLTableRowElement>)} />
  )
)
TableRow.displayName = "TableRow"

const TableHead = React.forwardRef<HTMLTableCellElement, HeadCellProps>(
  ({ className, ...props }, ref) => (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <MuiTableCell ref={ref as React.Ref<any>} variant="head" className={className} {...(props as React.HTMLAttributes<HTMLTableCellElement>)} />
  )
)
TableHead.displayName = "TableHead"

const TableCell = React.forwardRef<HTMLTableCellElement, DataCellProps>(
  ({ className, ...props }, ref) => (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <MuiTableCell ref={ref as React.Ref<any>} variant="body" className={className} {...(props as React.HTMLAttributes<HTMLTableCellElement>)} />
  )
)
TableCell.displayName = "TableCell"

const TableCaption = React.forwardRef<HTMLTableCaptionElement, CaptionProps>(
  ({ className, ...props }, ref) => (
    <caption ref={ref} className={className} {...props} />
  )
)
TableCaption.displayName = "TableCaption"

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
}
