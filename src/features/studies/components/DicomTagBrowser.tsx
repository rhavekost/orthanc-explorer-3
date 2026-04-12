import { useMemo, useState } from 'react';
import { DicomTagsTable } from '@/components/domain/DicomTagsTable';
import type { DicomTagRow } from '@/components/domain/DicomTagsTable/types';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

export interface DicomTagEntry {
  tag: string;
  name: string;
  vr: string;
  value: string;
  children?: DicomTagEntry[];
}

export function generateStudyDemoTags(study: {
  patientName: string;
  patientId: string;
  patientBirthDate?: Date;
  patientSex?: string;
  studyInstanceUID: string;
  studyDate: Date;
  studyDescription?: string;
  accessionNumber?: string;
}): DicomTagEntry[] {
  const formatDate = (d: Date) =>
    `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;

  return [
    { tag: '(0002,0001)', name: 'File Meta Information Version', vr: 'OB', value: '00\\01' },
    {
      tag: '(0002,0002)',
      name: 'Media Storage SOP Class UID',
      vr: 'UI',
      value: '1.2.840.10008.5.1.4.1.1.2',
    },
    { tag: '(0002,0010)', name: 'Transfer Syntax UID', vr: 'UI', value: '1.2.840.10008.1.2.1' },
    {
      tag: '(0002,0012)',
      name: 'Implementation Class UID',
      vr: 'UI',
      value: '1.2.276.0.7230010.3.0.3.6.7',
    },
    { tag: '(0002,0013)', name: 'Implementation Version Name', vr: 'SH', value: 'ORTHANC-1.12.3' },
    { tag: '(0008,0005)', name: 'Specific Character Set', vr: 'CS', value: 'ISO_IR 100' },
    { tag: '(0008,0008)', name: 'Image Type', vr: 'CS', value: 'ORIGINAL\\PRIMARY\\AXIAL' },
    { tag: '(0008,0016)', name: 'SOP Class UID', vr: 'UI', value: '1.2.840.10008.5.1.4.1.1.2' },
    {
      tag: '(0008,0018)',
      name: 'SOP Instance UID',
      vr: 'UI',
      value: '1.2.840.113619.2.55.3.604688119.969.1364202859.810',
    },
    { tag: '(0008,0020)', name: 'Study Date', vr: 'DA', value: formatDate(study.studyDate) },
    { tag: '(0008,0030)', name: 'Study Time', vr: 'TM', value: '091523.000' },
    { tag: '(0008,0050)', name: 'Accession Number', vr: 'SH', value: study.accessionNumber || '' },
    { tag: '(0008,0060)', name: 'Modality', vr: 'CS', value: 'CT' },
    { tag: '(0008,0070)', name: 'Manufacturer', vr: 'LO', value: 'GE MEDICAL SYSTEMS' },
    { tag: '(0008,0080)', name: 'Institution Name', vr: 'LO', value: 'MERCY GENERAL HOSPITAL' },
    { tag: '(0008,0090)', name: "Referring Physician's Name", vr: 'PN', value: 'DR. WILSON^JAMES' },
    {
      tag: '(0008,1030)',
      name: 'Study Description',
      vr: 'LO',
      value: study.studyDescription || '',
    },
    { tag: '(0008,103E)', name: 'Series Description', vr: 'LO', value: 'CHEST W/O CONTRAST 5mm' },
    { tag: '(0008,1090)', name: "Manufacturer's Model Name", vr: 'LO', value: 'Revolution CT' },
    {
      tag: '(0008,1115)',
      name: 'Referenced Series Sequence',
      vr: 'SQ',
      value: '1 item(s)',
      children: [
        {
          tag: '(0008,1150)',
          name: 'Referenced SOP Class UID',
          vr: 'UI',
          value: '1.2.840.10008.5.1.4.1.1.2',
        },
        {
          tag: '(0008,1155)',
          name: 'Referenced SOP Instance UID',
          vr: 'UI',
          value: '1.2.840.113619.2.55.3.2831133414.144.1364202859.678',
        },
        {
          tag: '(0020,000E)',
          name: 'Series Instance UID',
          vr: 'UI',
          value: '1.2.840.113619.2.55.3.604688119.969.1364202859.234',
        },
      ],
    },
    { tag: '(0010,0010)', name: "Patient's Name", vr: 'PN', value: study.patientName },
    { tag: '(0010,0020)', name: 'Patient ID', vr: 'LO', value: study.patientId },
    {
      tag: '(0010,0030)',
      name: "Patient's Birth Date",
      vr: 'DA',
      value: study.patientBirthDate ? formatDate(study.patientBirthDate) : '',
    },
    { tag: '(0010,0040)', name: "Patient's Sex", vr: 'CS', value: study.patientSex || '' },
    { tag: '(0010,1010)', name: "Patient's Age", vr: 'AS', value: '062Y' },
    { tag: '(0010,1030)', name: "Patient's Weight", vr: 'DS', value: '78.5' },
    { tag: '(0018,0015)', name: 'Body Part Examined', vr: 'CS', value: 'CHEST' },
    { tag: '(0018,0050)', name: 'Slice Thickness', vr: 'DS', value: '5.000000' },
    { tag: '(0018,0060)', name: 'KVP', vr: 'DS', value: '120' },
    { tag: '(0018,0088)', name: 'Spacing Between Slices', vr: 'DS', value: '5.000000' },
    { tag: '(0018,0090)', name: 'Data Collection Diameter', vr: 'DS', value: '500.000000' },
    { tag: '(0018,1100)', name: 'Reconstruction Diameter', vr: 'DS', value: '360.000000' },
    { tag: '(0018,1110)', name: 'Distance Source to Detector', vr: 'DS', value: '949.075012' },
    { tag: '(0018,1120)', name: 'Gantry/Detector Tilt', vr: 'DS', value: '0.000000' },
    { tag: '(0018,1150)', name: 'Exposure Time', vr: 'IS', value: '570' },
    { tag: '(0018,1151)', name: 'X-Ray Tube Current', vr: 'IS', value: '210' },
    { tag: '(0018,1152)', name: 'Exposure', vr: 'IS', value: '3' },
    { tag: '(0018,1160)', name: 'Filter Type', vr: 'SH', value: 'BODY FILTER' },
    { tag: '(0018,1170)', name: 'Generator Power', vr: 'IS', value: '25200' },
    { tag: '(0018,1210)', name: 'Convolution Kernel', vr: 'SH', value: 'STANDARD' },
    { tag: '(0018,5100)', name: 'Patient Position', vr: 'CS', value: 'HFS' },
    { tag: '(0020,000D)', name: 'Study Instance UID', vr: 'UI', value: study.studyInstanceUID },
    {
      tag: '(0020,000E)',
      name: 'Series Instance UID',
      vr: 'UI',
      value: '1.2.840.113619.2.55.3.604688119.969.1364202859.234',
    },
    { tag: '(0020,0010)', name: 'Study ID', vr: 'SH', value: '4521' },
    { tag: '(0020,0011)', name: 'Series Number', vr: 'IS', value: '2' },
    { tag: '(0020,0013)', name: 'Instance Number', vr: 'IS', value: '1' },
    {
      tag: '(0020,0032)',
      name: 'Image Position (Patient)',
      vr: 'DS',
      value: '-178.3\\-319.7\\-455.0',
    },
    {
      tag: '(0020,0037)',
      name: 'Image Orientation (Patient)',
      vr: 'DS',
      value: '1.0\\0.0\\0.0\\0.0\\1.0\\0.0',
    },
    { tag: '(0020,1041)', name: 'Slice Location', vr: 'DS', value: '-455.000000' },
    { tag: '(0028,0002)', name: 'Samples per Pixel', vr: 'US', value: '1' },
    { tag: '(0028,0004)', name: 'Photometric Interpretation', vr: 'CS', value: 'MONOCHROME2' },
    { tag: '(0028,0010)', name: 'Rows', vr: 'US', value: '512' },
    { tag: '(0028,0011)', name: 'Columns', vr: 'US', value: '512' },
    { tag: '(0028,0030)', name: 'Pixel Spacing', vr: 'DS', value: '0.703125\\0.703125' },
    { tag: '(0028,0100)', name: 'Bits Allocated', vr: 'US', value: '16' },
    { tag: '(0028,0101)', name: 'Bits Stored', vr: 'US', value: '16' },
    { tag: '(0028,0102)', name: 'High Bit', vr: 'US', value: '15' },
    { tag: '(0028,0103)', name: 'Pixel Representation', vr: 'US', value: '1' },
    { tag: '(0028,1050)', name: 'Window Center', vr: 'DS', value: '40' },
    { tag: '(0028,1051)', name: 'Window Width', vr: 'DS', value: '400' },
    { tag: '(0028,1052)', name: 'Rescale Intercept', vr: 'DS', value: '-1024' },
    { tag: '(0028,1053)', name: 'Rescale Slope', vr: 'DS', value: '1' },
    {
      tag: '(0040,0275)',
      name: 'Request Attributes Sequence',
      vr: 'SQ',
      value: '1 item(s)',
      children: [
        {
          tag: '(0040,0007)',
          name: 'Scheduled Procedure Step Description',
          vr: 'LO',
          value: 'CT CHEST WO',
        },
        { tag: '(0040,0009)', name: 'Scheduled Procedure Step ID', vr: 'SH', value: 'SPS001' },
        { tag: '(0040,1001)', name: 'Requested Procedure ID', vr: 'SH', value: 'RP001' },
      ],
    },
  ];
}

/** A pending tag modification captured by the editable table. */
export interface TagModification {
  tag: string;
  name: string;
  originalValue: string;
  newValue: string;
}

/** VR types that must remain read-only (UIDs, pixel data, sequences). */
const READ_ONLY_VRS = new Set(['UI', 'SQ', 'OB', 'OW', 'OF', 'OD', 'UN']);

/** Flatten DicomTagEntry[] (including nested SQ children) to DicomTagRow[]. */
function rowsFromTags(entries: DicomTagEntry[]): DicomTagRow[] {
  const result: DicomTagRow[] = [];
  for (const entry of entries) {
    result.push({ tag: entry.tag, name: entry.name, vr: entry.vr, value: entry.value });
    if (entry.children && entry.children.length > 0) {
      result.push(...rowsFromTags(entry.children));
    }
  }
  return result;
}

interface DicomTagBrowserProps {
  study: {
    patientName: string;
    patientId: string;
    patientBirthDate?: Date;
    patientSex?: string;
    studyInstanceUID: string;
    studyDate: Date;
    studyDescription?: string;
    accessionNumber?: string;
  };
  /** Real DICOM tags fetched from Orthanc. If provided, demo tags are not used. */
  tags?: DicomTagEntry[];
  /** When true, renders an editable table instead of the read-only DicomTagsTable. */
  editable?: boolean;
  /** Called whenever the set of pending modifications changes (editable mode only). */
  onModificationsChange?: (mods: TagModification[]) => void;
}

/** Read-only path: delegates to DicomTagsTable. */
function ReadOnlyTagBrowser({ rows }: { rows: DicomTagRow[] }) {
  return <DicomTagsTable rows={rows} />;
}

/** Editable path: inline-editing table with double-click to edit. */
function EditableTagBrowser({
  rows,
  onModificationsChange,
}: {
  rows: DicomTagRow[];
  onModificationsChange?: (mods: TagModification[]) => void;
}) {
  const [editingTag, setEditingTag] = useState<string | null>(null);
  const [pendingValues, setPendingValues] = useState<Record<string, string>>({});

  const handleDoubleClick = (tag: string, vr: string) => {
    if (READ_ONLY_VRS.has(vr)) return;
    setEditingTag(tag);
  };

  const commitEdit = (row: DicomTagRow, newValue: string) => {
    const originalValue = row.value;
    const updated = { ...pendingValues };

    if (newValue === originalValue) {
      delete updated[row.tag];
    } else {
      updated[row.tag] = newValue;
    }

    setPendingValues(updated);
    setEditingTag(null);

    const mods: TagModification[] = rows
      .filter((r) => r.tag in updated)
      .map((r) => ({
        tag: r.tag,
        name: r.name,
        originalValue: r.value,
        newValue: updated[r.tag],
      }));

    onModificationsChange?.(mods);
  };

  return (
    <div className="border rounded-md overflow-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-xs w-[120px]">Tag</TableHead>
            <TableHead className="text-xs w-[60px]">VR</TableHead>
            <TableHead className="text-xs">Name</TableHead>
            <TableHead className="text-xs">Value</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => {
            const isReadOnly = READ_ONLY_VRS.has(row.vr);
            const currentValue = pendingValues[row.tag] ?? row.value;
            const isModified = row.tag in pendingValues;
            const isEditing = editingTag === row.tag;

            return (
              <TableRow
                key={row.tag}
                className={isReadOnly ? 'opacity-60' : 'cursor-pointer hover:bg-muted/50'}
                onDoubleClick={() => handleDoubleClick(row.tag, row.vr)}
              >
                <TableCell className="font-mono text-xs">{row.tag}</TableCell>
                <TableCell className="font-mono text-xs text-muted-foreground">{row.vr}</TableCell>
                <TableCell className="text-xs">{row.name}</TableCell>
                <TableCell className="text-xs">
                  {isEditing ? (
                    <Input
                      autoFocus
                      className="h-6 text-xs py-0 px-1"
                      defaultValue={currentValue}
                      onBlur={(e) => commitEdit(row, e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') commitEdit(row, e.currentTarget.value);
                        if (e.key === 'Escape') setEditingTag(null);
                      }}
                    />
                  ) : (
                    <span
                      className={isModified ? 'text-amber-700 dark:text-amber-400 font-medium' : ''}
                    >
                      {currentValue || <span className="italic text-muted-foreground">empty</span>}
                    </span>
                  )}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}

export default function DicomTagBrowser({
  study,
  tags,
  editable = false,
  onModificationsChange,
}: DicomTagBrowserProps) {
  const allTags = useMemo(() => tags ?? generateStudyDemoTags(study), [tags, study]);
  const rows = useMemo(() => rowsFromTags(allTags), [allTags]);

  if (editable) {
    return <EditableTagBrowser rows={rows} onModificationsChange={onModificationsChange} />;
  }

  return <ReadOnlyTagBrowser rows={rows} />;
}
