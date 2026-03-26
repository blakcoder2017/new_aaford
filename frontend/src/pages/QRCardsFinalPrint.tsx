// import React, { useEffect } from 'react';
// import { useLocation, useNavigate } from 'react-router-dom';
// import careLogo from '../assets/images/care.png';
// const QRCardsFinalPrint = () => {
//   const location = useLocation();
//   const navigate = useNavigate();

//   // Get beneficiaries from location.state
//   const beneficiaries = React.useMemo(
//     () => location.state?.beneficiaries || [],
//     [location.state]
//   );

//   console.log('Beneficiaries for printing:', beneficiaries);
//   // Optional: Redirect back if no data is found (e.g. on page refresh)
//   useEffect(() => {
//     if (!beneficiaries.length) {
//       navigate('/print-qrcards-list'); // change path to your main QR cards page
//     } else {
//       // Automatically trigger print
//       setTimeout(() => window.print(), 300);
//     }
//   }, [beneficiaries, navigate]);

//   return (
//     <div className="grid grid-cols-2 gap-4 print:grid-cols-2 print:gap-4 p-4">
//       {beneficiaries.map((b) => (
//         <div
//           key={b.beneficiary_id}
//           className="border border-gray-300 p-4 rounded-lg w-full h-full flex flex-col items-center"
//           style={{ pageBreakInside: 'avoid' }}
//         >
//           <img src={`http://localhost:9000${b.qr_code_path}`} alt="QR Code" width="300" className="mb-4" />
//           <h2 className="font-bold text-lg">{b.beneficiary_id}</h2>
//           <hr className="w-full border-gray-200 my-2" />
//           <h3 className="text-lg">{b.name}</h3>
//           <p className="text-sm">Gender: {b.sex}</p>
//           <p className="text-sm">{b.District} | {b.community}</p>
//           <img src={careLogo} alt="Logo" width="158" className="mt-4" />
//         </div>
//       ))}
//     </div>
//   );
// };

// export default QRCardsFinalPrint;
import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import careLogo from '../assets/images/care.png';

const QRCardsFinalPrint = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const beneficiaries = React.useMemo(
    () => location.state?.beneficiaries || [],
    [location.state]
  );

  useEffect(() => {
    if (!beneficiaries.length) {
      navigate('/print-qrcards-list');
    } else {
      setTimeout(() => window.print(), 300);
    }
  }, [beneficiaries, navigate]);

  return (
    <div className="print:bg-white print:text-black bg-white text-black p-4 print:p-0">
      <div
        className="grid grid-cols-1 md:grid-cols-2 gap-4 print:grid-cols-2 print:gap-0"
        style={{
          pageBreakInside: 'avoid',
        }}
      >
        {beneficiaries.map((b) => (
          <div
            key={b.beneficiary_id}
            className="flex flex-col items-center justify-between border border-gray-300 p-4 rounded-lg"
            style={{
              height: '5.5in', // Half of A4 height (11.69in / 2)
              width: '100%',
              pageBreakInside: 'avoid',
            }}
          >
            <img
              src={`http://localhost:8081${b.qr_code_path}`}
              alt="QR Code"
              width={50}
              className="mb-4"
            />
            <h2 className="font-bold text-lg">{b.beneficiary_id}</h2>
            <hr className="my-2 w-full border-gray-200" />
            <h3 className="text-lg">{b.name}</h3>
            <p className="text-sm">Gender: {b.sex}</p>
            <p className="text-sm">{b.District} | {b.community}</p>
            <img src={careLogo} alt="CARE Logo" width={158} className="mt-4" />
          </div>
        ))}
      </div>
    </div>
  );
};

export default QRCardsFinalPrint;