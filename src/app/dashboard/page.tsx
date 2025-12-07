"use client";
import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PageHeader } from "@/components/page-header";
import { Users, Calendar, Box, Wrench } from "lucide-react";
import { useDB } from '../firebase-provider';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { isToday } from 'date-fns';

export default function DashboardPage() {
    const db = useDB();
    const [stats, setStats] = useState({
        upcomingAppointments: 0,
        lowStockItems: 0,
        totalCustomers: 0,
        servicesToday: 0
    });

    useEffect(() => {
        if (!db) return;

        // Fetch appointments
        const appointmentsQuery = query(collection(db, 'appointments'), where('status', '==', 'Scheduled'));
        const unsubAppointments = onSnapshot(appointmentsQuery, (snapshot) => {
            let todayCount = 0;
            const upcoming = snapshot.docs.filter(doc => {
                const scheduledDate = doc.data().scheduledAt.toDate();
                if (isToday(scheduledDate)) {
                    todayCount++;
                }
                return scheduledDate > new Date();
            });
            setStats(prev => ({ ...prev, upcomingAppointments: upcoming.length, servicesToday: todayCount }));
        });

        // Fetch inventory
        const inventoryQuery = query(collection(db, 'inventory'));
        const unsubInventory = onSnapshot(inventoryQuery, (snapshot) => {
            const lowStock = snapshot.docs.filter(doc => doc.data().quantity < doc.data().lowStockThreshold);
            setStats(prev => ({ ...prev, lowStockItems: lowStock.length }));
        });

        // Fetch customers
        const customersQuery = collection(db, 'customers');
        const unsubCustomers = onSnapshot(customersQuery, (snapshot) => {
            setStats(prev => ({ ...prev, totalCustomers: snapshot.size }));
        });

        return () => {
            unsubAppointments();
            unsubInventory();
            unsubCustomers();
        };
    }, [db]);

  return (
    <>
      <PageHeader title="Dashboard" description="A quick overview of your workshop." />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Upcoming Appointments</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.upcomingAppointments}</div>
            <p className="text-xs text-muted-foreground">Services scheduled for the coming days.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock Items</CardTitle>
            <Box className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.lowStockItems}</div>
            <p className="text-xs text-muted-foreground">Items that need reordering soon.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Customers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalCustomers}</div>
            <p className="text-xs text-muted-foreground">Total number of registered customers.</p>
          </CardContent>
        </Card>
         <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Services Today</CardTitle>
            <Wrench className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.servicesToday}</div>
            <p className="text-xs text-muted-foreground">Vehicles being serviced today.</p>
          </CardContent>
        </Card>
      </div>
      <div className="mt-8">
        {/* Placeholder for more complex charts or tables */}
        <Card>
            <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground">Activity feed will be shown here.</p>
            </CardContent>
        </Card>
      </div>
    </>
  );
}
