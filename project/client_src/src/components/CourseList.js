import React, { Component } from 'react';
import { Card, Grid, Label, Button, Image, Icon, Modal, Popup, Form, TextArea } from 'semantic-ui-react';
import ModalAddCourse from './modals/ModalAddCourse';
import ModalDelete from './modals/ModalDelete';
import Course from './Course';
import InlineError from './messages/InlineError';
import axiosInstance from '../lib/axiosInstance';

const inlineStyle = {
  modal: {
    marginTop: '0px !important',
    marginLeft: 'auto',
    marginRight: 'auto'
  }
};

class CourseList extends Component {
  constructor(props) {
    super(props);
    this.state = {
      courses: [],
      courseName: '',
      courseDescr: '',
      courseUrl: '',
      courseGit: '',
      open: false,
      errors: {},
      nameOK: false,
    };
    this.show = this.show.bind(this);
    this.close = this.close.bind(this);
    this.reset = this.reset.bind(this);
    this.validate = this.validate.bind(this);
    this.onSubmit = this.onSubmit.bind(this);
  }

  componentDidMount() {
    if (this.props.udId) {
      axiosInstance.get('/userdetails/' + this.props.udId + '/coursesTaken')
        .then((response) => {
          this.setState({ courses: response.data });
        })
        .catch((error) => console.log('Cannot get courses: ', error.response));
    }
  }

  show = dimmer => () => {
    this.setState({
      dimmer,
      open: true,
      errors: {},
      courseName: '',
      courseDescr: '',
      courseUrl: '',
      courseGit: ''
    });
  };

  close = () => {
    this.reset();
  };

  reset = () => {
    this.setState({
      nameOK: false,
      open: false,
      errors: {},
    });
  }

  validate = () => {
    const errors = {};
    if (!this.state.courseName) { errors.name = "Can't be blank"; }
    return errors;
  };

  onSubmit = () => {
    const errors = this.validate();
    this.setState({ errors });

    if (Object.keys(errors).length === 0) {
      this.setState({ open: false });
      let payload = {
        name: this.state.courseName,
        descr: this.state.courseDescr ? this.state.courseDescr : '',
        url: this.state.courseUrl,
        git: this.state.courseGit
      };
      axiosInstance.post('/userdetails/' + this.props.udId + '/coursesTaken', payload)
        .then((response) => {
          var newCourses = this.state.courses.concat(response.data);
          this.setState({ courses: newCourses });
        })
        .catch((error) => console.log('Cannot create course: ', error.response));
    }
  };

  deleteCourse = (id) => {
    axiosInstance.delete('/userdetails/' + this.props.udId + '/coursesTaken/' + id)
      .then(() => {
        var newCourses = this.state.courses.filter(course => course.id !== id);
        this.setState({ courses: newCourses });
      })
      .catch((error) => {
        console.log('Cannot delete course: ', error.response);
        if (error.response && error.response.data) {
          console.log('Delete error details:', JSON.stringify(error.response.data, null, 2));
        }
      });
  };

  editCourse = (id, payload) => {
    axiosInstance.put('/userdetails/' + this.props.udId + '/coursesTaken/' + id, payload)
      .then((response) => {
        var newCourses = this.state.courses.map(course => course.id === id ? response.data : course);
        this.setState({ courses: newCourses });
      })
      .catch((error) => console.log('Cannot update course: ', error.response));
  };

  render() {
    const { open, dimmer, errors, nameOK } = this.state;

    return (
      <div>
        {this.props.edit ? (
          <Popup
          trigger={
            <Button id='add' basic color='blue' onClick={this.show('blurring')}> + Add Course</Button>
          }
          content='Add a new course'
          size='tiny'
        />
        ) : null}
        <Modal size='small' dimmer={dimmer} open={open} onClose={this.close} style={inlineStyle.modal} >
          <Modal.Header>+ Add Course</Modal.Header>
          <Modal.Content>
            <Card.Group itemsPerRow={2}>
              <Card>
                <Card.Content>
                  <Card.Description>
                    <Form>
                      <Grid>
                        <Grid.Row>
                          <Grid.Column width={16}>
                            <Form.Field>
                              {errors.name && <InlineError text={errors.name} />}
                              <Form.Input
                                fluid
                                placeholder='Course name (required)'
                                type='text'
                                id='courseName'
                                name='courseName'
                                className='login-form-control'
                                value={this.state.courseName}
                                onChange={(e) => {
                                  this.setState({ courseName: e.target.value });
                                  if (e.target.value)
                                    this.setState({ nameOK: true });
                                  else
                                    this.setState({ nameOK: false });
                                }}
                              />
                            </Form.Field>
                          </Grid.Column>
                        </Grid.Row>
                        <Grid.Row>
                          <Grid.Column width={16}>
                            <Form.Input
                              id='courseDescr'
                              name='courseDescr'
                              control={TextArea}
                              autoHeight
                              placeholder='Description'
                              value={this.state.courseDescr}
                              onChange={(e) => this.setState({ courseDescr: e.target.value })}
                            />
                          </Grid.Column>
                        </Grid.Row>
                        <Grid.Row>
                          <Grid.Column>
                            <Form.Input
                              id='courseUrl'
                              name='courseUrl'
                              width={16}
                              placeholder='Project website (Paste the HTTP address here) '
                              value={this.state.courseUrl}
                              onChange={(e) => this.setState({ courseUrl: e.target.value })}
                            />
                          </Grid.Column>
                        </Grid.Row>
                        <Grid.Row>
                          <Grid.Column width={16}>
                            <Form.Input
                              id='courseGit'
                              name='courseGit'
                              placeholder='Git repository (Paste the HTTP address here) '
                              value={this.state.courseGit}
                              width={16}
                              onChange={(e) => this.setState({ courseGit: e.target.value })}
                            />
                          </Grid.Column>
                        </Grid.Row>
                      </Grid>
                    </Form>
                  </Card.Description><br />
                  <Card.Description>
                  </Card.Description>
                  <br />
                </Card.Content>
              </Card>
            </Card.Group>
          </Modal.Content>
          <Modal.Actions>
            <Button color='black' onClick={this.close}>
              Cancel
            </Button>
            <Button
              disabled={!nameOK}
              positive
              icon='checkmark'
              labelPosition='right'
              content='Save'
              onClick={this.onSubmit}
            />
          </Modal.Actions>
        </Modal>
        <Card.Group itemsPerRow='2'>
          {this.state.courses.map((course) => (
            <Course
              key={course.id}
              index={course.id}
              udId={this.props.udId}
              name={course.name}
              descr={course.descr}
              url={course.url}
              git={course.git}
              delete={this.deleteCourse}
              update={this.editCourse}
              buttons={Boolean(this.props.edit)}
            />
          ))}
        </Card.Group>
      </div>
    );
  }
}

export default CourseList;
