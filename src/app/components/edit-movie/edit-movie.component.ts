import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DatabaseService } from '../../shared/services/database.service';
import { AngularFireStorage } from '@angular/fire/compat/storage';
import { MovieInterface } from '../../shared/interfaces/movie-interface';

@Component({
  selector: 'app-edit-movie',
  templateUrl: './edit-movie.component.html',
  styleUrls: ['./edit-movie.component.scss']
})
export class EditMovieComponent implements OnInit {

  @Input() movie!: MovieInterface;              
  @Output() closeModal = new EventEmitter<void>(); 

  movieForm!: FormGroup;
  selectedFile: File | null = null; 
  previewUrl: string | null = null; 

  constructor(
    private fb: FormBuilder,
    private databaseService: DatabaseService,
  ) {}

  ngOnInit() {
    this.movieForm = this.fb.group({
      name: [this.movie.name || '', [Validators.required]],
      rating: [this.movie.rating || 0, [Validators.required]],
      analises: [this.movie.analises || '', [Validators.required]],
      photo_path: [this.movie.photo_path || '']
    });

    this.previewUrl = this.movie.photo_path || null;
  }

  setRating(rating: number) {
    this.movieForm.patchValue({ rating });
  }

  onFileSelected(event: any) {
    this.selectedFile = event.target.files[0];
    if (this.selectedFile) {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.previewUrl = e.target.result;
      };
      reader.readAsDataURL(this.selectedFile);
    }
  }

  onSubmit() {
  console.log('Valores atuais do form:', this.movieForm.value);

  if (this.movieForm.valid) {
    const formData = this.movieForm.value;

    this.databaseService.updateDocument('movies', this.movie.id, formData)
      .then(() => {
        console.log('Documento Atualizado com sucesso');
        this.closeModal.emit();
      })
      .catch((error) => {
        console.error('Erro ao atualizar:', error);
      });
  }
}


  onClose() {
    this.closeModal.emit();
  }
}
