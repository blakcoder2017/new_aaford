// // newui/src/pages/LiveWorkbookPage.tsx
// import React, { useState, useEffect } from 'react';
// import { HotTable } from '@handsontable/react';
// import { registerAllModules } from 'handsontable/registry';
// import 'handsontable/dist/handsontable.full.min.css';
// import { Button } from '@/components/ui/button';
// import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
// import { FileDown, Cloud } from 'lucide-react';
// import * as XLSX from 'xlsx';

// // Register all Handsontable modules
// registerAllModules();

// /**
//  * Parses the CSV data from the Google Sheet and formats it for Handsontable.
//  * @param csvData The raw string data from the sheet.
//  * @returns A 2D array representing the spreadsheet rows and columns.
//  */
// const parseSheetData = (csvData: string): (string | number)[][] => {
//     const rows = csvData.split('\n').filter(r => r.trim() !== '');
//     if (rows.length === 0) return [];

//     const header = rows[0].split(',');
//     const body = rows.slice(1).map(line => {
//         // Create a full row, placing the line content in the first column
//         const fullRow = [line];
//         // Pad the rest of the columns with empty strings to match the header length
//         while (fullRow.length < header.length) {
//             fullRow.push('');
//         }
//         return fullRow;
//     });

//     return [header, ...body];
// };

// const FamPage = () => {
//   const [data, setData] = useState<(string | number)[][]>([]);
//   const [loading, setLoading] = useState(true);

//   // Effect to load data from the Google Sheet when the component mounts
//   useEffect(() => {
//     const sheetContent = `Category of Feedback,Month of report,Numbers of feedback Received,Brief on Feedback Givers, (eg Gender, Govt officials, partner, Community members, locations etc ),Action taken / being taken
// 1. Expression of gratitude
// 2. Suggestions for improvement
// 3. Request for information
// 4. Request for assistance
// 5. Minor dissatisfaction with services provided
// 6. Major dissatisfaction with services and security issues
// 7. Report on violence, protection concern
// 8. Sensitive complaint; (eg PSHEA, Fraud, Corruption, Staff Misconduct)
// 9. Outside of Scope`;
    
//     const parsed = parseSheetData(sheetContent);
//     setData(parsed);
//     setLoading(false); // Set loading to false after data is processed
//   }, []);


//   const handleDownload = () => {
//     const workbook = XLSX.utils.book_new();
//     const worksheet = XLSX.utils.aoa_to_sheet(data);
//     XLSX.utils.book_append_sheet(workbook, worksheet, 'AAFORD_FAM_Export');
//     XLSX.writeFile(workbook, 'GoogleSheetExport.xlsx');
//   };

//   return (
//     <div className="space-y-6">
//       <Card>
//         <CardHeader className="flex flex-row items-center justify-between">
//             <div>
//                 <CardTitle>FAM WORKBOOK</CardTitle>
               
//             </div>
//             <Button onClick={handleDownload} disabled={loading}>
//                 <FileDown className="w-4 h-4 mr-2" />
//                 Download as Excel
//             </Button>
//         </CardHeader>
//         <CardContent>
//           <div id="hot-app">
//             {loading ? (
//                 <p>Loading data from Google Drive...</p>
//             ) : (
//                 <HotTable
//                   data={data.slice(1)} // Pass data without the header row
//                   colHeaders={data[0] as string[]} // Use the first row as headers
//                   rowHeaders={true}
//                   height="auto"
//                   width="100%"
//                   licenseKey="non-commercial-and-evaluation"
//                   contextMenu={true}
//                   dropdownMenu={true}
//                   filters={true}
//                   columnSorting={true}
//                   manualColumnResize={true}
//                   manualRowResize={true}
//                   afterChange={(changes, source) => {
//                     if (source !== 'loadData') {
//                       const allData = [data[0], ...changes[0][0].hot.getData()];
//                       setData(allData);
//                     }
//                   }}
//                 />
//             )}
//           </div>
//         </CardContent>
//       </Card>
//     </div>
//   );
// };

// export default FamPage;
// newui/src/pages/FamPage.tsx
import React, { useState, useEffect } from 'react';
import { HotTable } from '@handsontable/react';
import { registerAllModules } from 'handsontable/registry';
import 'handsontable/dist/handsontable.full.min.css';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { FileDown, Plus, Table2 } from 'lucide-react';
import * as XLSX from 'xlsx';

// Register all Handsontable modules
registerAllModules();

// --- Data Types and Initial Data ---
type SheetData = (string | number)[][];
interface Sheet {
  name: string;
  data: SheetData;
}

const templateData: SheetData = [
  [
    "Category of Feedback",
    "Month of report",
    "Numbers of feedback Received",
    "Brief on Feedback Givers, (eg Gender, Govt officials, partner, Community members, locations etc )",
    "Action taken / being taken"
  ],
  ["1. Expression of gratitude", "", "", "", ""],
  ["2. Suggestions for improvement", "", "", "", ""],
  ["3. Request for information", "", "", "", ""],
  ["4. Request for assistance", "", "", "", ""],
  ["5. Minor dissatisfaction with services provided", "", "", "", ""],
  ["6. Major dissatisfaction with services and security issues", "", "", "", ""],
  ["7. Report on violence, protection concern", "", "", "", ""],
  ["8. Sensitive complaint; (eg PSHEA, Fraud, Corruption, Staff Misconduct)", "", "", "", ""],
  ["9. Outside of Scope", "", "", "", ""]
];


const FamPage = () => {
  const [sheets, setSheets] = useState<Sheet[]>([]);
  const [activeSheetIndex, setActiveSheetIndex] = useState(0);

  // *** MODIFIED EFFECT ***
  // Initialize with sheets named Sheet1 to Sheet15
  useEffect(() => {
    const initialSheets: Sheet[] = [];
    for (let i = 1; i <= 4; i++) {
        initialSheets.push({
            name: `Q${i}`,
            // Create a deep copy of the template for each sheet
            data: JSON.parse(JSON.stringify(templateData)) 
        });
    }
    setSheets(initialSheets);
  }, []);
  
  const activeSheet = sheets[activeSheetIndex];

  // *** MODIFIED FUNCTION ***
  // Adds a new sheet with the next number in the sequence
  const handleAddSheet = () => {
    const newSheetName = `Sheet${sheets.length + 1}`;
    const newSheetData = JSON.parse(JSON.stringify(templateData)); // Copy template

    setSheets([...sheets, { name: newSheetName, data: newSheetData }]);
    setActiveSheetIndex(sheets.length); // Switch to the new sheet
  };

  const handleDataChange = (newData: SheetData) => {
    const newSheets = [...sheets];
    newSheets[activeSheetIndex].data = newData;
    setSheets(newSheets);
  };
  
  const handleDownload = () => {
    const workbook = XLSX.utils.book_new();
    sheets.forEach(sheet => {
        const worksheet = XLSX.utils.aoa_to_sheet(sheet.data);
        XLSX.utils.book_append_sheet(workbook, worksheet, sheet.name);
    });
    XLSX.writeFile(workbook, 'FAM_Workbook.xlsx');
  };
  
  if (sheets.length === 0) {
      return <div>Initializing Workbook...</div>;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
            <div>
                <CardTitle>Feedback and Accountability Mechanism (FAM) Workbook</CardTitle>
                 <CardDescription>
                    Track feedback across different sheets. Add new sheets as needed.
                </CardDescription>
            </div>
            <Button onClick={handleDownload} disabled={sheets.length === 0}>
                <FileDown className="w-4 h-4 mr-2" />
                Download as Excel
            </Button>
        </CardHeader>
        <CardContent>
          <div id="hot-app">
              <HotTable
                  key={activeSheetIndex}
                  data={activeSheet.data}
                  rowHeaders={true}
                  colHeaders={true}
                  height="auto"
                  width="100%"
                  licenseKey="non-commercial-and-evaluation"
                  contextMenu={true}
                  dropdownMenu={true}
                  filters={true}
                  columnSorting={true}
                  manualColumnResize={true}
                  manualRowResize={true}
                  afterChange={(changes, source) => {
                    if (source !== 'loadData') {
                      handleDataChange(changes[0][0].hot.getData());
                    }
                  }}
                />
          </div>
          <div className="flex items-center border-t mt-1 pt-1 space-x-1 overflow-x-auto">
             {sheets.map((sheet, index) => (
                <Button 
                    key={index} 
                    variant={index === activeSheetIndex ? 'secondary' : 'ghost'}
                    size="sm"
                    onClick={() => setActiveSheetIndex(index)}
                    className="flex-shrink-0"
                >
                    <Table2 className="w-4 h-4 mr-2"/>
                    {sheet.name}
                </Button>
             ))}
             <Button variant="ghost" size="icon" onClick={handleAddSheet} title="Add New Sheet">
                <Plus className="w-4 h-4"/>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default FamPage;