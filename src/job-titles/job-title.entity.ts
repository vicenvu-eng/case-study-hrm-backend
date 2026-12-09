import {
    Check,
    Column,
    Entity,
    PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('job_titles')
@Check(`"salary_range_min" >= 0`)
@Check(`"salary_range_max" >= "salary_range_min"`)
export class JobTitle {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'varchar', length: 100, unique: true })
    title: string;

    @Column({
        name: 'salary_range_min',
        type: 'numeric',
        precision: 10,
        scale: 2,
        nullable: true,
    })
    salaryRangeMin: string | null;

    @Column({
        name: 'salary_range_max',
        type: 'numeric',
        precision: 10,
        scale: 2,
        nullable: true,
    })
    salaryRangeMax: string | null;
}