import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";
import { Role } from "../../../shared/enums/user-role.enum.js";




@Entity('users')
export class User{
   @PrimaryGeneratedColumn()
   id:number

   @Column({unique:true})
   mobile:string
   @Column()
   password:string
   @Column({type:'enum' , enum :Role , default:Role.EMPLOYEE})
   role:Role

}