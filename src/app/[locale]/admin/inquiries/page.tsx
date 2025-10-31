
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { unstable_setRequestLocale } from "next-intl/server";

const mockInquiries = [
    { id: '1', question: 'What is the ruling on fasting on the day of Arafah?', status: 'Answered', date: '2024-05-10' },
    { id: '2', question: 'How to perform the Witr prayer?', status: 'Answered', date: '2024-05-09' },
    { id: '3', question: 'Is it permissible to combine prayers while traveling?', status: 'Pending', date: '2024-05-11' },
];


export default function AdminInquiriesPage({params: {locale}}: {params: {locale: string}}) {
  unstable_setRequestLocale(locale);

  return (
    <div className="space-y-6">
        <h2 className="text-3xl font-bold tracking-tight">Manage Inquiries</h2>

        <Card>
            <CardHeader>
                <CardTitle>AI Inquiries</CardTitle>
                <CardDescription>A log of questions asked to the AI Imam.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Question</TableHead>
                            <TableHead className="hidden sm:table-cell">Status</TableHead>
                            <TableHead className="hidden md:table-cell">Date</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {mockInquiries.map((inquiry) => (
                            <TableRow key={inquiry.id}>
                                <TableCell className="font-medium">{inquiry.question}</TableCell>
                                <TableCell className="hidden sm:table-cell">
                                    <Badge variant={inquiry.status === 'Answered' ? 'default' : 'secondary'}>
                                        {inquiry.status}
                                    </Badge>
                                </TableCell>
                                <TableCell className="hidden md:table-cell">{inquiry.date}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    </div>
  );
}
