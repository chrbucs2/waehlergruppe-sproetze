import {useMemo, useState} from 'react';

import { SiteFooter } from '../components/SiteFooter';
import { HeadSectionWithLogo } from '../components/headsection/HeadSectionWithLogo';
import { MainSectionContainer } from '../components/mainsection/MainSectionContainer';
import { MainSectionCardList } from '../components/mainsection/MainSectionCardList';
import { MainSectionHeader } from '../components/mainsection/MainSectionHeader';
import {NEWS_PATH} from '../lib/constants';
import { useSeo } from '../lib/seo';
import { ScheduleModel } from '../models/pages/ScheduleModel';
import MainSectionCard from "../components/mainsection/MainSectionCard";
import {MoreButton} from "../components/common/button/MoreButton";
import {buildNewsOverviewUrl, getScheduleStatus} from "../lib/content";
import styled from "styled-components";

export const MoreButtonWrapper = styled.div`
    margin-top: 18px;
    justify-self: start;
`;

interface ScheduleOverviewPageProps {
    items: ScheduleModel[];
    onShowImpressum: () => void;
    onShowDatenschutz: () => void;
}

export function ScheduleOverviewPage({
    items,
    onShowImpressum,
    onShowDatenschutz,
}: ScheduleOverviewPageProps) {
    useSeo({
        title: 'Termine für Sprötze',
        description: 'Sitzungen, Veranstaltungen und Termine der Wählergruppe Sprötze in und rund um Sprötze.',
        canonicalPath: '/termine',
    });

    // state of show more button
    const [showAllUpcoming, setShowAllUpcoming] = useState(false);

    // divide into upcoming and past schedule items
    const now = useMemo(() => new Date(), []);
    const pastSchedule = useMemo(
        () => items
            .filter(item => !item.hidden)
            .filter(
                (item) =>
                    getScheduleStatus(item, now) === 'past'
            )
            .reverse(),
        [now, items],
    );
    const upcomingSchedule = useMemo(
        () => items
            .filter(item => !item.hidden)
            .filter(
                (item) =>
                    getScheduleStatus(item, now) === 'upcoming'
            ),
        [now, items],
    );

    const firstUpcomingDate = upcomingSchedule[0]?.date;
    const firstDayUpcomingSchedule = upcomingSchedule.filter(
        (item) => item.date === firstUpcomingDate,
    );

    // Keep all appointments on the next date visible when the list is collapsed.
    const visibleUpcomingSchedule = showAllUpcoming
        ? upcomingSchedule
        : firstDayUpcomingSchedule;

    return (
        <>
            <HeadSectionWithLogo
                eyebrow="Termine"
                title="Termine für Sprötze"
                lead="Der nächste relevante Termin zuerst, weitere bei Bedarf."
                actions={[
                    {href: '/', label: 'Zur WGS Startseite', variant: 'primary'},
                    {href: buildNewsOverviewUrl(), label: 'Zu den News', variant: 'secondary'},
                ]}
            />

            <MainSectionContainer>
                <MainSectionHeader
                    eyebrow="Anstehend"
                    title={firstDayUpcomingSchedule.length === 1 ? 'Nächster Termin' : 'Nächste Termine'}
                />
                <MainSectionCardList>
                    {visibleUpcomingSchedule.map((item) => (
                        <MainSectionCard item={item} key={item.id} />
                    ))}
                </MainSectionCardList>
                {upcomingSchedule.length > firstDayUpcomingSchedule.length && (
                    <MoreButtonWrapper>
                        <MoreButton
                            expanded={showAllUpcoming}
                            onClick={() => setShowAllUpcoming((prevState) => !prevState)}
                            moreLabel={`Weitere Termine anzeigen (${upcomingSchedule.length - firstDayUpcomingSchedule.length})`}
                        />
                    </MoreButtonWrapper>
                )}
            </MainSectionContainer>

            <MainSectionContainer>
                <MainSectionHeader
                    eyebrow="Rückblick"
                    title="Vergangene Sitzungen"
                />
                <MainSectionCardList>
                    {pastSchedule.map((item) => (
                        <MainSectionCard item={item} key={item.id} />
                    ))}
                </MainSectionCardList>
            </MainSectionContainer>

            <SiteFooter onShowImpressum={onShowImpressum} onShowDatenschutz={onShowDatenschutz} />
        </>
    );
}
