
'use client';

import * as React from 'react';
import type { Customer, ContractFormValues } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { format } from 'date-fns';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';

export const defaultClauses = {
    subscriptionGrant: 'Subject to the terms of this Agreement, Provider grants Customer a non-exclusive, non-transferable, limited right to access and use the Services during the Subscription Term solely for Customer’s internal business purposes.',
    term: 'The Initial Term begins on the Effective Date and continues for twelve (12) months. The Agreement will automatically renew for successive Renewal Terms unless either party provides at least ninety (90) days’ written notice prior to the end of the then-current term.',
    terminationForCause: 'Either party may terminate this Agreement for material breach, provided the breaching party has been given thirty (30) days’ written notice and failed to cure the breach within that period.',
    terminationForInsolvency: 'Either party may terminate immediately if the other becomes insolvent or files for bankruptcy.',
    effectOfTermination: 'Upon termination, all rights to use the Services cease. Outstanding payment obligations remain due.',
    limitationOfLiability: 'Neither party shall be liable for indirect, incidental, or consequential damages. Provider’s total liability will not exceed the total amount paid by Customer in the twelve (12) months preceding the claim.',
    confidentiality: 'Each party agrees to protect the other’s Confidential Information with the same degree of care used to protect its own, but no less than reasonable care.'
};

const Section = ({ title, children }: { title: string, children: React.ReactNode }) => (
    <div className="py-4">
        <h3 className="text-lg font-semibold mb-2">{title}</h3>
        <div className="space-y-4 text-muted-foreground">{children}</div>
    </div>
);

const SubSection = ({ title, children }: { title: string, children: React.ReactNode }) => (
    <div className="py-2">
        <h4 className="font-semibold mb-1 text-foreground">{title}</h4>
        <div className="space-y-2">{children}</div>
    </div>
);

export function ContractPreview({ customer, ...data }: { customer: Customer } & ContractFormValues) {
    if (typeof data.creditsPerMonth === 'undefined' || !data.clauses || !data.agentTiers || !data.creditTiers) {
        return null; // or a loading skeleton
    }
    
    return (
       <ScrollArea className="h-full">
            <Card className="border-0 shadow-none rounded-none">
                <CardHeader>
                    <CardTitle>Master Subscription Agreement</CardTitle>
                    <CardDescription>
                        This is a preview of the contract. Changes from the left panel will be reflected here.
                    </CardDescription>
                </CardHeader>
                <CardContent className="prose prose-sm max-w-none text-foreground">
                    <p>This Master Subscription Agreement (“Agreement”) is entered into by and between SDRcloud, Inc. (“Provider”) and the customer identified above (“Customer”). This Agreement governs Customer’s access to and use of the SDRcloud AI Sales Development Platform (“Services”).</p>

                    <Separator className="my-6" />

                     <Section title="1. DEFINITIONS">
                        <ul className="list-disc pl-5 space-y-2">
                           <li><span className="font-semibold">“Agent”</span> – An AI-driven sales development resource deployed within the SDRcloud platform that interacts with prospects via electronic means.</li>
                            <li><span className="font-semibold">“Active Agent”</span> – An Agent that is assigned to a Campaign and consuming Credits during the Term.</li>
                            <li><span className="font-semibold">“Additional Agent”</span> – Any Agent in excess of the number of Agents included in the initial Subscription Order.</li>
                            <li><span className="font-semibold">“Credits”</span> – The unit of measure used to track system usage (e.g., outreach messages, AI-generated responses, or other defined actions).</li>
                            <li><span className="font-semibold">“Initial Term”</span> – The first twelve (12) months of the Subscription Term.</li>
                            <li><span className="font-semibold">“Renewal Term”</span> – Subsequent twelve (12) month periods following the Initial Term, unless otherwise agreed in writing.</li>
                            <li><span className="font-semibold">“SLA”</span> – Service Level Agreement, as defined in Section 6.</li>
                            <li><span className="font-semibold">“Order Form”</span> – The executed document (electronic or paper) that specifies the number of Agents, Credits, and applicable fees.</li>
                            <li><span className="font-semibold">“Support Hours”</span> – Monday–Friday, 8:00 AM – 6:00 PM (Customer’s local time, unless otherwise stated).</li>
                        </ul>
                    </Section>

                    <Section title="2. SUBSCRIPTION GRANT">
                        <p>{data.clauses.subscriptionGrant}</p>
                    </Section>

                    <Section title="3. TERM AND TERMINATION">
                         <SubSection title="3.1 Term">
                            <p>{data.clauses.term}</p>
                        </SubSection>
                        <SubSection title="3.2 Termination for Cause">
                            <p>{data.clauses.terminationForCause}</p>
                        </SubSection>
                        <SubSection title="3.3 Termination for Insolvency">
                            <p>{data.clauses.terminationForInsolvency}</p>
                        </SubSection>
                        <SubSection title="3.4 Effect of Termination">
                            <p>{data.clauses.effectOfTermination}</p>
                        </SubSection>
                    </Section>

                    <Section title="4. FEES AND PAYMENT">
                        <SubSection title="4.1 Subscription Fees">
                             <ul className="list-disc pl-5 space-y-2">
                                <li>Customer will pay the subscription fee as set forth in the applicable Order Form, covering the number of Agents and Credits purchased.</li>
                                <li className="flex items-center gap-2">
                                    The subscription includes 
                                    <span className="font-bold bg-primary/10 px-2 py-1 rounded-md text-primary">{data.agentCount}</span> Agents and 
                                    <span className="font-bold bg-primary/10 px-2 py-1 rounded-md text-primary">{data.creditsPerMonth.toLocaleString()}</span> Credits per month.
                                </li>
                             </ul>
                        </SubSection>
                         <SubSection title="4.2 Additional Agents">
                            <p>Additional Agents may be added mid-term at the rate specified in the Order Form. Fees will be prorated for the remainder of the Term.</p>
                            <Table className="w-full text-left border-collapse my-2">
                                <TableHeader><TableRow><TableHead>Tier</TableHead><TableHead className="text-right">Price per Agent/Month</TableHead><TableHead className="text-right">Credits per Agent</TableHead></TableRow></TableHeader>
                                <TableBody>
                                    {data.agentTiers.map(tier => (
                                        <TableRow key={tier.tier}>
                                            <TableCell className="border-b p-2">{tier.tier}</TableCell>
                                            <TableCell className="border-b p-2 text-right">${tier.price.toLocaleString()}</TableCell>
                                            <TableCell className="border-b p-2 text-right">{tier.credits.toLocaleString()}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </SubSection>
                        <SubSection title="4.3 Additional Credits">
                            <p>Additional Credits may be purchased at the per-credit rate specified in the Order Form. Credits expire at the end of the applicable month unless otherwise agreed.</p>
                            <Table className="w-full text-left border-collapse my-2">
                                <TableHeader><TableRow><TableHead>Tier</TableHead><TableHead className="text-right">Price per Credit</TableHead></TableRow></TableHeader>
                                <TableBody>
                                    {data.creditTiers.map(tier => (
                                        <TableRow key={tier.tier}>
                                            <TableCell className="border-b p-2">{tier.tier}</TableCell>
                                            <TableCell className="border-b p-2 text-right">${tier.price.toFixed(2)}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </SubSection>
                        <SubSection title="4.4 Payment Terms">
                            <p>All fees are due within thirty (30) days of invoice unless otherwise agreed in writing. Late payments are subject to a 1.5% monthly finance charge.</p>
                        </SubSection>
                         <SubSection title="4.5 Taxes">
                            <p>Fees are exclusive of applicable taxes, which will be invoiced to Customer.</p>
                        </SubSection>
                    </Section>

                    <Section title="5. USE OF SERVICES">
                        <p>Customer shall:</p>
                        <ul className="list-disc pl-5 space-y-2">
                            <li>Comply with all applicable laws, including but not limited to CAN-SPAM, TCPA, GDPR, and CCPA.</li>
                            <li>Ensure proper consent is obtained for all outreach conducted via the Services.</li>
                            <li>Be solely responsible for Customer Data accuracy and content.</li>
                            <li>Not reverse engineer, copy, or misuse the Services.</li>
                        </ul>
                    </Section>

                    <Section title="6. SERVICE LEVEL AGREEMENT (SLA)">
                        <SubSection title="6.1 Availability">
                            <p>Provider will maintain 99.5% uptime for the Services, excluding scheduled maintenance and force majeure events.</p>
                        </SubSection>
                        <SubSection title="6.2 Support">
                            <ul className="list-disc pl-5 space-y-2">
                                <li>Critical Issues: Response within 2 business hours</li>
                                <li>High Priority: Response within 4 business hours</li>
                                <li>Medium Priority: Response within 1 business day</li>
                                <li>Low Priority: Response within 2 business days</li>
                            </ul>
                        </SubSection>
                        <SubSection title="6.3 Remedies">
                            <p>If Provider fails to meet the SLA in two or more consecutive months, Customer may request service credits equal to 5% of the monthly subscription fee for each month affected, up to a maximum of 20% in any given quarter.</p>
                        </SubSection>
                    </Section>

                    <Section title="7. WARRANTIES AND DISCLAIMERS">
                        <p>Provider warrants that:</p>
                        <ul className="list-disc pl-5 space-y-2">
                            <li>The Services will substantially conform to the documentation.</li>
                            <li>The Services will be provided in a professional manner consistent with industry standards.</li>
                        </ul>
                        <p className="font-bold mt-2">Disclaimer: Except as expressly provided, the Services are provided “as is” without warranties of any kind.</p>
                    </Section>

                    <Section title="8. LIMITATION OF LIABILITY">
                        <p>{data.clauses.limitationOfLiability}</p>
                    </Section>

                    <Section title="9. CONFIDENTIALITY">
                         <p>{data.clauses.confidentiality}</p>
                    </Section>

                    <Section title="10. DATA SECURITY AND PRIVACY">
                        <p>Provider will:</p>
                         <ul className="list-disc pl-5 space-y-2">
                            <li>Use commercially reasonable security measures to protect Customer Data.</li>
                            <li>Process Customer Data solely to provide the Services.</li>
                            <li>Follow its posted Privacy Policy, incorporated herein by reference.</li>
                        </ul>
                    </Section>
                    
                     <Section title="11. DISPUTE RESOLUTION AND ARBITRATION">
                        <p>Any disputes will be resolved by binding arbitration under the rules of the American Arbitration Association. The arbitration will be held in 
                            <span className="font-bold bg-primary/10 px-2 py-1 rounded-md text-primary mx-1">{data.arbitrationCity}</span>,
                            <span className="font-bold bg-primary/10 px-2 py-1 rounded-md text-primary mx-1">{data.arbitrationState}</span>
                        , unless both parties agree otherwise. Each party will bear its own costs.</p>
                    </Section>

                    <Section title="12. GENERAL TERMS">
                         <ul className="list-disc pl-5 space-y-2">
                            <li><span className="font-semibold">Entire Agreement:</span> This Agreement, together with any Order Forms, constitutes the entire agreement between the parties.</li>
                            <li><span className="font-semibold">Amendments:</span> Must be in writing and signed by both parties.</li>
                            <li><span className="font-semibold">Assignment:</span> Neither party may assign without prior written consent, except to an affiliate or successor in interest.</li>
                            <li><span className="font-semibold">Notices:</span> Will be sent to the addresses in the Order Form.</li>
                        </ul>
                    </Section>

                    <Separator className="my-6" />

                    <div className="text-center font-semibold">IN WITNESS WHEREOF, the parties have executed this Agreement as of the Effective Date.</div>
                    
                    <div className="grid grid-cols-2 gap-8 mt-8">
                        <div className="space-y-2">
                            <p className="font-bold">SDRCLOUD, INC.</p>
                            <div className="border-b h-10"></div>
                            <p>By: ___________________________</p>
                            <p>Name:</p>
                            <p>Title:</p>
                            <p>Date:</p>
                        </div>
                        <div className="space-y-2">
                            <p className="font-bold">{customer.name.toUpperCase()}</p>
                            <div className="border-b h-10"></div>
                            <p>By: ___________________________</p>
                            <p>Name:</p>
                            <p>Title:</p>
                            <p>Date:</p>
                        </div>
                    </div>
                </CardContent>
            </Card>
       </ScrollArea>
    );
}
