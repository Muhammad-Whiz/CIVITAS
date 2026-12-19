module.exports=[193695,(a,b,c)=>{b.exports=a.x("next/dist/shared/lib/no-fallback-error.external.js",()=>require("next/dist/shared/lib/no-fallback-error.external.js"))},569264,a=>{a.n(a.i(354832))},650645,a=>{a.n(a.i(827572))},923576,a=>{a.n(a.i(104858))},517537,a=>{a.n(a.i(903363))},13718,a=>{a.n(a.i(685523))},118198,a=>{a.n(a.i(545518))},444067,a=>{a.n(a.i(436102))},896424,a=>{a.n(a.i(19225))},823946,a=>{"use strict";a.s(["StudentsTable",()=>b]);let b=(0,a.i(211857).registerClientReference)(function(){throw Error("Attempted to call StudentsTable() from the server but StudentsTable is on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.")},"[project]/src/app/admin/students/students-table.tsx <module evaluation>","StudentsTable")},728788,a=>{"use strict";a.s(["StudentsTable",()=>b]);let b=(0,a.i(211857).registerClientReference)(function(){throw Error("Attempted to call StudentsTable() from the server but StudentsTable is on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.")},"[project]/src/app/admin/students/students-table.tsx","StudentsTable")},457658,a=>{"use strict";a.i(823946);var b=a.i(728788);a.n(b)},303718,a=>{"use strict";var b=a.i(907997),c=a.i(193505),d=a.i(457658);async function e(){let a=await (0,c.d1Query)(`SELECT
        s.id, s.userId, s.rollNo, s.programSlug, s.programName,
        s.semester, s.section, s.status, s.cnic, s.phone,
        s.guardianName, s.admissionDate,
        u.name      AS userName,
        u.email     AS userEmail,
        u.isActive  AS userIsActive
       FROM Student s
       JOIN User u ON u.id = s.userId
       ORDER BY s.status ASC, s.rollNo ASC
       LIMIT 200`),e=a.map(a=>a.id),f=new Map,g=new Map;if(e.length>0){let a=e.map(()=>"?").join(", "),[b,d]=await Promise.all([(0,c.d1Query)(`SELECT id, studentId, challanNo, title, semester,
                amountDue, amountPaid, dueDate, status, paidAt, createdAt
           FROM FeeRecord
           WHERE studentId IN (${a})
           ORDER BY studentId ASC, createdAt ASC`,...e),(0,c.d1Query)(`SELECT id, studentId, title, category, isDownloadable, note, issuedAt
           FROM StudentDocument
           WHERE studentId IN (${a})
           ORDER BY studentId ASC, issuedAt DESC`,...e)]);for(let a of b){let b=f.get(a.studentId)??[];b.push(a),f.set(a.studentId,b)}for(let a of d){let b=g.get(a.studentId)??[];b.push(a),g.set(a.studentId,b)}}let h=a.map(a=>({id:a.id,rollNo:a.rollNo,programSlug:a.programSlug,programName:a.programName,semester:a.semester,section:a.section,status:a.status,cnic:a.cnic,phone:a.phone,guardianName:a.guardianName,admissionDate:a.admissionDate,user:{name:a.userName,email:a.userEmail,isActive:(0,c.fromBool)(a.userIsActive)},feeRecords:(f.get(a.id)??[]).map(a=>({id:a.id,challanNo:a.challanNo,title:a.title,semester:a.semester,amountDue:a.amountDue,amountPaid:a.amountPaid,dueDate:a.dueDate,status:a.status,paidAt:a.paidAt})),documents:(g.get(a.id)??[]).map(a=>({id:a.id,title:a.title,category:a.category,isDownloadable:(0,c.fromBool)(a.isDownloadable),note:a.note,issuedAt:a.issuedAt}))}));return(0,b.jsx)(d.StudentsTable,{students:h})}a.s(["default",()=>e,"dynamic",0,"force-dynamic","metadata",0,{title:"Students"}])}];

//# sourceMappingURL=%5Broot-of-the-server%5D__47b71396._.js.map