import React from "react";
import Button from "./Button";
import { X } from "lucide-react";

// Define column type
export interface TableColumn<T> {
  header: string;
  accessor: keyof T | ((data: T) => React.ReactNode);
  sortable?: boolean;
}

// Define base table props
interface BaseTableProps {
  className?: string;
  isStriped?: boolean;
  enableSelection?: boolean;
  enableGroupActions?: boolean;
  bordered?: boolean;
  hoverable?: boolean;
  compact?: boolean;
  children: React.ReactNode;
  groupActionsbutton?: React.ReactNode;
  selectedItems?: string[];
  onSelectedItemsChange?: (items: string[]) => void;
}

// Define table head props
interface TableHeadProps {
  className?: string;
  children: React.ReactNode;
  enableSelection?: boolean;
  onSelectAll?: (checked: boolean) => void;
}

// Define table head cell props
interface TableHeadCellProps {
  className?: string;
  children: React.ReactNode;
}

// Define table body props
interface TableBodyProps {
  className?: string;
  children: React.ReactNode;
  isStriped?: boolean;
  hoverable?: boolean;
  noDataText?: string;
  showNoData?: boolean;
  bordered?: boolean;
}

// Define table row props
interface TableRowProps {
  className?: string;
  children: React.ReactNode;
  onSelect?: () => void;
  isSelected?: boolean;
  hoverable?: boolean;
  noDataText?: string;
  id?: string;
  enableSelection?: boolean;
  onClick?: (e: React.MouseEvent<HTMLTableRowElement>) => void;
}

// Define table cell props - handles both click and event propagation
interface TableCellProps {
  className?: string;
  children: React.ReactNode;
  compact?: boolean;
  onClick?: (e: React.MouseEvent<HTMLElement>) => void;
}

// Define table props
export interface TableProps<T> {
  data: T[];
  columns: TableColumn<T>[];
  onEdit?: (item: T) => void;
  onDelete?: (item: T) => void;
  onDeleteSelected?: (items: T[]) => void;
  headerClassName?: string;
  rowClassName?: string;
  cellClassName?: string;
  noDataText?: string;
  enableSelection?: boolean;
  onSelectionChange?: (selectedItems: T[]) => void;
}

// Create the Table component with its subcomponents
export const Table: React.FC<BaseTableProps> & {
  Head: React.FC<TableHeadProps>;
  HeadCell: React.FC<TableHeadCellProps>;
  Body: React.FC<TableBodyProps>;
  Row: React.FC<TableRowProps>;
  Cell: React.FC<TableCellProps>;
} = ({
  className = "",
  bordered = false,
  enableSelection = false,
  enableGroupActions = true,
  groupActionsbutton,
  selectedItems = [],
  onSelectedItemsChange = () => {},
  children,
}) => {
  const handleSelectAll = (checked: boolean) => {
    if (!enableSelection) return;

    const allIds = React.Children.toArray(children)
      .filter(
        (child): child is React.ReactElement<TableBodyProps> =>
          React.isValidElement(child) && child.type === Table.Body
      )
      .flatMap((body: React.ReactElement<TableBodyProps>) =>
        React.Children.toArray(body.props.children)
          .filter(
            (row): row is React.ReactElement<TableRowProps> =>
              React.isValidElement(row) && row.type === Table.Row
          )
          .map((row: React.ReactElement<TableRowProps>) => row.props.id)
      )
      .filter((id): id is string => typeof id === "string");

    const newSelectedIds = checked ? allIds : [];
    onSelectedItemsChange(newSelectedIds);
  };

  const handleRowSelect = (id: string, checked: boolean) => {
    if (!enableSelection) return;

    const newSelectedIds = checked
      ? [...selectedItems, id]
      : selectedItems.filter((selectedId) => selectedId !== id);

    onSelectedItemsChange(newSelectedIds);
  };

  // Clone children to inject selection props
  const childrenWithSelection = React.Children.map(children, (child) => {
    if (!React.isValidElement(child)) return child;

    if (child.type === Table.Head) {
      return React.cloneElement(child as React.ReactElement<TableHeadProps>, {
        enableSelection,
        onSelectAll: handleSelectAll,
      });
    }

    if (child.type === Table.Body) {
      const bodyChildren = React.Children.map(
        (child.props as TableBodyProps).children,
        (row) => {
          if (!React.isValidElement(row) || row.type !== Table.Row) return row;

          return React.cloneElement(row as React.ReactElement<TableRowProps>, {
            isSelected: enableSelection
              ? selectedItems.includes((row.props as TableRowProps).id || "")
              : false,
            onSelect: () =>
              handleRowSelect(
                (row.props as TableRowProps).id || "",
                !selectedItems.includes((row.props as TableRowProps).id || "")
              ),
            enableSelection,
          });
        }
      );

      return React.cloneElement(child as React.ReactElement<TableBodyProps>, {
        children: bodyChildren,
      });
    }

    return child;
  });

  return (
    <div
      className={`w-full  rounded-md ${className}  border border-gray-200/50 `}
    >
      {enableSelection && enableGroupActions && selectedItems.length > 0 && (
        <div className="p-2 bg-gray-50  border-b border-gray-200/50  transition-all duration-500 animate-in fade-in-0 zoom-in-95">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600 ">
              {selectedItems.length} éléments sélectionnés
            </span>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  onSelectedItemsChange([]);
                }}
                icon={<X size={16} />}
              >
                Effacer la sélection
              </Button>
              {groupActionsbutton}
            </div>
          </div>
        </div>
      )}
      <div className="overflow-x-auto">
        <table
          className={`w-full divide-y divide-gray-200  ${
            bordered ? "border border-gray-200/50 " : ""
          }`}
        >
          {childrenWithSelection}
        </table>
      </div>
    </div>
  );
};

// Table Head component
const TableHead: React.FC<TableHeadProps> = ({
  className = "",
  children,
  enableSelection,
  onSelectAll,
}) => {
  return (
    <thead className={`bg-gray-50 text-gray-900 ${className}`}>
      <tr>
        {enableSelection && (
          <th className="w-12 px-3 py-2 ">
            <div className="flex items-center justify-center">
              <input
                type="checkbox"
                className="w-4 h-4 text-blue-600 bg-gray-50    rounded focus:ring-blue-500 focus:ring-2 cursor-pointer transition-all duration-200 hover:scale-110"
                onChange={(e) => onSelectAll?.(e.target.checked)}
              />
            </div>
          </th>
        )}
        {children}
      </tr>
    </thead>
  );
};

TableHead.displayName = "TableHead";

// Table Head Cell component
const TableHeadCell: React.FC<TableHeadCellProps> = ({
  className = "",
  children,
}) => {
  return (
    <th
      className={`px-6 py-4 text-left font-semibold text-xs text-gray-700 uppercase border-b border-gray-200/50 ${className}`}
    >
      <div className="flex items-center">
        <span className="truncate">{children}</span>
      </div>
    </th>
  );
};

TableHeadCell.displayName = "TableHeadCell";

// Table Body component
const TableBody: React.FC<TableBodyProps> = ({
  className = "",
  children,
  isStriped = false,
  hoverable = false,
  noDataText = "Aucune donnée disponible",
  showNoData = false,
  bordered = false,
}) => {
  return (
    <tbody
      className={`bg-white divide-y divide-gray-200/50 ${className} ${
        isStriped ? "[&>tr:nth-child(even)]:bg-gray-50/50" : ""
      } ${hoverable ? "[&>tr:hover]:bg-gray-50/70" : ""} ${
        bordered ? "[&>tr>td]:border [&>tr>td]:border-gray-200/50" : ""
      }`}
    >
      {showNoData ? (
        <tr>
          <td colSpan={100} className="px-3 py-4 text-center text-gray-500">
            {noDataText}
          </td>
        </tr>
      ) : (
        children
      )}
    </tbody>
  );
};

TableBody.displayName = "TableBody";

// Table Row component
const TableRow: React.FC<TableRowProps> = ({
  className = "",
  children,
  onSelect,
  isSelected,
  hoverable = false,
  noDataText,
  id,
  enableSelection,
  onClick,
}) => {
  if (noDataText) {
    return (
      <tr>
        <td
          colSpan={100}
          className="px-3 py-4 text-center text-gray-500 dark:text-gray-300"
          id={id}
        >
          {noDataText}
        </td>
      </tr>
    );
  }

  return (
    <tr
      className={`${className} ${
        hoverable ? "hover:bg-gray-50/70 transition-colors duration-150" : ""
      } `}
      onClick={onClick}
    >
      {enableSelection && (
        <td className="whitespace-nowrap  w-12 ">
          <div className="flex items-center justify-center h-full">
            <input
              type="checkbox"
              className="w-4 h-4 text-blue-600 bg-gray-50 border-gray-400 rounded focus:ring-blue-500 focus:ring-2 cursor-pointer transition-all duration-200 hover:scale-110"
              checked={isSelected}
              onChange={onSelect}
            />
          </div>
        </td>
      )}
      {children}
    </tr>
  );
};

TableRow.displayName = "TableRow";

// Table Cell component
const TableCell: React.FC<TableCellProps> = ({
  className = "",
  children,
  compact = false,
  onClick,
}) => {
  return (
    <td
      className={`${
        compact ? "px-2 py-1" : "px-6 py-4"
      } text-sm text-gray-800 ${className}`}
      onClick={onClick}
    >
      {children}
    </td>
  );
};

TableCell.displayName = "TableCell";

// Assign subcomponents to the main Table component
Table.Head = TableHead;
Table.HeadCell = TableHeadCell;
Table.Body = TableBody;
Table.Row = TableRow;
Table.Cell = TableCell;
